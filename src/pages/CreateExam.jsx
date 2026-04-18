import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, doc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const emptyQuestion = () => ({
  text: '',
  options: ['', '', '', ''],
  correctIndex: 0,
});

export default function CreateExam() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 = exam info, 2 = questions
  const [examId, setExamId] = useState(null);
  const [examInfo, setExamInfo] = useState({
    title: '',
    description: '',
    duration: 30,
    status: 'active',
    passingScore: 60,
  });
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Step 1: Save exam metadata
  const handleSaveExam = async (e) => {
    e.preventDefault();
    if (!examInfo.title.trim()) { setError('Title is required.'); return; }
    setSaving(true);
    setError('');
    try {
      const docRef = await addDoc(collection(db, 'exams'), {
        ...examInfo,
        duration: Number(examInfo.duration),
        passingScore: Number(examInfo.passingScore),
        createdBy: user.uid,
        questionCount: 0,
        createdAt: serverTimestamp(),
      });
      setExamId(docRef.id);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Add new blank question
  const addQuestion = () => setQuestions(prev => [...prev, emptyQuestion()]);

  const updateQuestion = (qi, field, value) => {
    setQuestions(prev => {
      const updated = [...prev];
      if (field === 'text') updated[qi] = { ...updated[qi], text: value };
      else if (field === 'correctIndex') updated[qi] = { ...updated[qi], correctIndex: Number(value) };
      return updated;
    });
  };

  const updateOption = (qi, oi, value) => {
    setQuestions(prev => {
      const updated = [...prev];
      const opts = [...updated[qi].options];
      opts[oi] = value;
      updated[qi] = { ...updated[qi], options: opts };
      return updated;
    });
  };

  const removeQuestion = (qi) => {
    if (questions.length <= 1) return;
    setQuestions(prev => prev.filter((_, i) => i !== qi));
  };

  // Shuffle array in-place (Fisher-Yates)
  const shuffleQuestions = () => {
    setQuestions(prev => {
      const arr = [...prev];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    });
  };

  // Step 2: Save all questions
  const handleSaveQuestions = async (e) => {
    e.preventDefault();
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) { setError(`Question ${i + 1} is empty.`); return; }
      if (q.options.some(o => !o.trim())) { setError(`All options for Q${i + 1} must be filled.`); return; }
    }
    setSaving(true);
    setError('');
    try {
      const questionsCol = collection(db, 'exams', examId, 'questions');
      await Promise.all(questions.map((q, idx) =>
        addDoc(questionsCol, {
          text: q.text,
          options: q.options,
          correctIndex: q.correctIndex,
          order: idx,
        })
      ));
      // Update exam question count
      await updateDoc(doc(db, 'exams', examId), { questionCount: questions.length });
      setSuccess('Exam created successfully!');
      setTimeout(() => navigate('/admin'), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <button onClick={() => navigate('/admin')} className="text-gray-500 hover:text-gray-300 transition-colors">
              ← Back
            </button>
          </div>
          <h1 className="text-3xl font-black text-white">Create New Exam</h1>

          {/* Steps */}
          <div className="flex items-center gap-0 mt-4">
            {[1, 2].map((s) => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
                  step === s ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' :
                  step > s ? 'bg-emerald-600/20 text-emerald-400' : 'text-gray-500'
                }`}>
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                    step > s ? 'bg-emerald-500 text-white' : step === s ? 'bg-white text-blue-600' : 'bg-dark-700 text-gray-500'
                  }`}>{step > s ? '✓' : s}</span>
                  {s === 1 ? 'Exam Details' : 'Add Questions'}
                </div>
                {s < 2 && <div className="w-8 h-0.5 bg-dark-700 mx-1" />}
              </React.Fragment>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 mb-4 text-red-400 text-sm">{error}</div>
        )}
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 mb-4 text-emerald-400 text-sm flex items-center gap-2">
            <span>✅</span><span>{success}</span>
          </div>
        )}

        {/* STEP 1: Exam Info */}
        {step === 1 && (
          <form onSubmit={handleSaveExam} className="card space-y-5 animate-fade-in">
            <div>
              <label className="label">Exam Title *</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. JavaScript Fundamentals"
                value={examInfo.title}
                onChange={e => setExamInfo({ ...examInfo, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                className="input-field resize-none"
                rows={3}
                placeholder="Brief description of the exam..."
                value={examInfo.description}
                onChange={e => setExamInfo({ ...examInfo, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Duration (minutes)</label>
                <input
                  type="number"
                  min="5"
                  max="180"
                  className="input-field"
                  value={examInfo.duration}
                  onChange={e => setExamInfo({ ...examInfo, duration: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Passing Score (%)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  className="input-field"
                  value={examInfo.passingScore}
                  onChange={e => setExamInfo({ ...examInfo, passingScore: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="label">Status</label>
              <div className="flex gap-3">
                {['active', 'draft'].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setExamInfo({ ...examInfo, status: s })}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 capitalize transition-all ${
                      examInfo.status === s
                        ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                        : 'border-dark-600 text-gray-400 hover:border-dark-500'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Saving...' : 'Save & Add Questions →'}
            </button>
          </form>
        )}

        {/* STEP 2: Questions */}
        {step === 2 && (
          <form onSubmit={handleSaveQuestions} className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">{questions.length} question(s) added</p>
              <button
                type="button"
                onClick={shuffleQuestions}
                className="text-xs text-purple-400 hover:text-purple-300 bg-purple-500/10 border border-purple-500/20 px-3 py-1.5 rounded-lg transition-colors"
              >
                🔀 Randomize Order
              </button>
            </div>

            {questions.map((q, qi) => (
              <div key={qi} className="card space-y-4 animate-slide-up">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-sm">Question {qi + 1}</h3>
                  {questions.length > 1 && (
                    <button type="button" onClick={() => removeQuestion(qi)}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors">✕ Remove</button>
                  )}
                </div>

                <div>
                  <label className="label">Question Text</label>
                  <textarea
                    className="input-field resize-none"
                    rows={2}
                    placeholder="Enter the question..."
                    value={q.text}
                    onChange={e => updateQuestion(qi, 'text', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="label">Options (select correct answer)</label>
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => updateQuestion(qi, 'correctIndex', oi)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 border-2 transition-all ${
                          q.correctIndex === oi
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-dark-600 text-gray-500 hover:border-gray-400'
                        }`}
                      >
                        {String.fromCharCode(65 + oi)}
                      </button>
                      <input
                        type="text"
                        className="input-field flex-1"
                        placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                        value={opt}
                        onChange={e => updateOption(qi, oi, e.target.value)}
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <button type="button" onClick={addQuestion} className="btn-secondary w-full">
              + Add Another Question
            </button>

            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Saving...' : `✅ Save All ${questions.length} Questions`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
