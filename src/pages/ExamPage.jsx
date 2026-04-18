import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, getDocs, orderBy, query, addDoc, where } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import Timer from '../components/Timer';
import WebcamMonitor from '../components/WebcamMonitor';
import { setupAntiCheat, logSuspiciousActivity } from '../utils/antiCheat';

export default function ExamPage() {
  const { examId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: selectedIndex }
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [warnings, setWarnings] = useState([]);
  const [violationCount, setViolationCount] = useState(0);
  const [showWarning, setShowWarning] = useState(null);
  const cleanupAntiCheat = useRef(null);

  useEffect(() => {
    fetchExam();
  }, [examId]);

  const fetchExam = async () => {
    try {
      const examDoc = await getDoc(doc(db, 'exams', examId));
      if (!examDoc.exists()) { navigate('/student'); return; }
      setExam({ id: examDoc.id, ...examDoc.data() });

      const qSnap = await getDocs(query(collection(db, 'exams', examId, 'questions'), orderBy('order', 'asc')));
      const qs = qSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      // Randomize order
      for (let i = qs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [qs[i], qs[j]] = [qs[j], qs[i]];
      }
      setQuestions(qs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleWarning = useCallback((warning) => {
    setShowWarning(warning);
    setWarnings(prev => [...prev, { ...warning, timestamp: new Date().toISOString() }]);
    setTimeout(() => setShowWarning(null), 4000);
  }, []);

  const handleViolation = useCallback((violation) => {
    setViolationCount(prev => prev + 1);
    logSuspiciousActivity(db, examId, user.uid, violation);
  }, [examId, user]);

  const startExam = () => {
    setStarted(true);
    // Start anti-cheat
    cleanupAntiCheat.current = setupAntiCheat({
      onWarning: handleWarning,
      onViolation: handleViolation,
    });
  };

  const handleAnswer = (questionId, optIndex) => {
    setAnswers(prev => ({ ...prev, [questionId]: optIndex }));
  };

  const submitExam = useCallback(async () => {
    if (submitted) return;
    setSubmitted(true);
    cleanupAntiCheat.current?.();

    // Score calculation
    let score = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctIndex) score++;
    });
    const total = questions.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed = percentage >= (exam?.passingScore || 60);

    const resultData = {
      examId,
      examTitle: exam?.title || '',
      userId: user.uid,
      userName: user.displayName || user.email || '',
      answers,
      score,
      total,
      percentage,
      passed,
      violationCount,
      submittedAt: new Date(),
    };

    try {
      await addDoc(collection(db, 'results'), resultData);
    } catch (err) {
      console.error(err);
    }

    navigate(`/result/${examId}`, { state: resultData });
  }, [submitted, questions, answers, exam, examId, user, violationCount, navigate]);

  useEffect(() => {
    return () => { cleanupAntiCheat.current?.(); };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Instructions screen
  if (!started) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <div className="card animate-slide-up space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-blue-500/20 text-3xl">📋</div>
              <h1 className="text-2xl font-black text-white">{exam?.title}</h1>
              <p className="text-gray-400 text-sm mt-1">{exam?.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Duration', value: `${exam?.duration} minutes`, icon: '⏱' },
                { label: 'Questions', value: questions.length, icon: '📝' },
                { label: 'Passing Score', value: `${exam?.passingScore || 60}%`, icon: '🎯' },
                { label: 'Proctored', value: 'Yes (AI)', icon: '🛡' },
              ].map(item => (
                <div key={item.label} className="bg-dark-700/30 rounded-xl p-3 text-center border border-dark-600/50">
                  <div className="text-xl mb-1">{item.icon}</div>
                  <div className="text-sm font-bold text-white">{item.value}</div>
                  <div className="text-xs text-gray-500">{item.label}</div>
                </div>
              ))}
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 space-y-2">
              <p className="text-yellow-400 font-bold text-sm">⚠ Important Instructions</p>
              <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
                <li>Do <strong>not</strong> switch tabs or leave the exam window</li>
                <li>Webcam monitoring is active throughout the exam</li>
                <li>Copy/paste and right-click are disabled</li>
                <li>Exam auto-submits when the timer runs out</li>
                <li>Suspicious activity is logged and reported</li>
              </ul>
            </div>

            <button onClick={startExam} className="btn-primary w-full text-base py-4">
              🚀 Start Exam
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen no-select" onContextMenu={e => e.preventDefault()}>
      {/* Warning Overlay */}
      {showWarning && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-semibold text-sm animate-fade-in max-w-sm text-center ${
          showWarning.severity === 'critical' || showWarning.severity === 'high'
            ? 'bg-red-600 text-white'
            : 'bg-yellow-500 text-black'
        }`}>
          ⚠ {showWarning.message}
        </div>
      )}

      {/* Violation counter badge */}
      {violationCount > 0 && (
        <div className="fixed top-4 right-4 z-40 badge-red text-xs">
          ⚠ {violationCount} violation{violationCount !== 1 ? 's' : ''}
        </div>
      )}

      <div className="flex flex-col lg:flex-row min-h-screen">
        {/* Left: Exam content */}
        <div className="flex-1 p-4 lg:p-8">
          {/* Exam Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-lg font-black text-white">{exam?.title}</h1>
              <p className="text-xs text-gray-500">
                Question {currentIdx + 1} of {questions.length} · {answeredCount} answered
              </p>
            </div>
            <span className={`badge ${
              violationCount === 0 ? 'badge-green' : violationCount < 3 ? 'badge-yellow' : 'badge-red'
            }`}>
              {violationCount === 0 ? '🛡 Clean' : `⚠ ${violationCount} Violations`}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-dark-700 rounded-full h-1.5 mb-8">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question */}
          {currentQ && (
            <div className="card animate-fade-in space-y-6">
              <div className="flex items-start gap-4">
                <span className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-400 font-black text-sm flex items-center justify-center shrink-0">
                  {currentIdx + 1}
                </span>
                <h2 className="text-lg font-semibold text-white leading-relaxed">{currentQ.text}</h2>
              </div>

              <div className="space-y-3">
                {currentQ.options.map((opt, oi) => {
                  const isSelected = answers[currentQ.id] === oi;
                  return (
                    <button
                      key={oi}
                      onClick={() => handleAnswer(currentQ.id, oi)}
                      className={`w-full p-4 rounded-xl border-2 text-left font-medium text-sm transition-all duration-200 flex items-center gap-3 ${
                        isSelected
                          ? 'border-blue-500 bg-blue-500/10 text-blue-300 shadow-lg shadow-blue-500/10'
                          : 'border-dark-600 hover:border-dark-500 text-gray-300 hover:bg-dark-700/30'
                      }`}
                    >
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 shrink-0 ${
                        isSelected ? 'bg-blue-500 border-blue-500 text-white' : 'border-dark-500 text-gray-500'
                      }`}>
                        {String.fromCharCode(65 + oi)}
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6 gap-4">
            <button
              onClick={() => setCurrentIdx(i => Math.max(0, i - 1))}
              disabled={currentIdx === 0}
              className="btn-secondary disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIdx(i => Math.min(questions.length - 1, i + 1))}
                className="btn-primary"
              >
                Next →
              </button>
            ) : (
              <button
                onClick={submitExam}
                className="btn-success"
              >
                ✅ Submit Exam
              </button>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="w-full lg:w-72 p-4 lg:p-6 bg-dark-800/30 border-t lg:border-t-0 lg:border-l border-dark-700/50 space-y-4">
          {/* Timer */}
          <Timer
            durationSeconds={exam?.duration * 60 || 1800}
            onTimeUp={submitExam}
          />

          {/* Webcam */}
          <WebcamMonitor
            onWarning={handleWarning}
            onViolation={handleViolation}
            isActive={started && !submitted}
          />

          {/* Question Navigator */}
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Question Navigator</h3>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isCurrent = idx === currentIdx;
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-8 w-8 rounded-lg text-xs font-bold transition-all ${
                      isCurrent
                        ? 'bg-blue-600 text-white ring-2 ring-blue-400'
                        : isAnswered
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-dark-700 text-gray-500 hover:bg-dark-600'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500/30" /> Answered
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-dark-700" /> Skipped
              </span>
            </div>
          </div>

          {/* Submit button */}
          <button
            onClick={submitExam}
            className="btn-danger w-full text-sm py-2.5"
          >
            Submit ({answeredCount}/{questions.length})
          </button>
        </div>
      </div>
    </div>
  );
}
