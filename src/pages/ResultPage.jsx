import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function ResultPage() {
  const { examId } = useParams();
  const { state } = useLocation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [result, setResult] = useState(state || null);
  const [loading, setLoading] = useState(!state);

  useEffect(() => {
    if (state) return;
    // Fallback: fetch from Firestore
    const fetch = async () => {
      try {
        const snap = await getDocs(query(
          collection(db, 'results'),
          where('examId', '==', examId),
          where('userId', '==', user.uid)
        ));
        if (!snap.empty) setResult({ id: snap.docs[0].id, ...snap.docs[0].data() });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, [examId, user, state]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card text-center">
          <p className="text-gray-400">No result found.</p>
          <Link to="/student" className="btn-primary mt-4 inline-block">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const { score, total, percentage, passed, violationCount, examTitle } = result;
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (percentage / 100) * circumference;

  const getGrade = () => {
    if (percentage >= 90) return { grade: 'A+', label: 'Excellent', color: 'text-emerald-400' };
    if (percentage >= 80) return { grade: 'A', label: 'Very Good', color: 'text-emerald-400' };
    if (percentage >= 70) return { grade: 'B', label: 'Good', color: 'text-blue-400' };
    if (percentage >= 60) return { grade: 'C', label: 'Passed', color: 'text-yellow-400' };
    return { grade: 'F', label: 'Failed', color: 'text-red-400' };
  };
  const { grade, label, color } = getGrade();

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Result Card */}
        <div className="card animate-slide-up text-center space-y-6">
          {/* Status Banner */}
          <div className={`py-3 px-6 rounded-xl inline-flex items-center gap-3 mx-auto ${
            passed
              ? 'bg-emerald-500/10 border border-emerald-500/30'
              : 'bg-red-500/10 border border-red-500/30'
          }`}>
            <span className="text-2xl">{passed ? '🏆' : '😔'}</span>
            <span className={`text-xl font-black ${passed ? 'text-emerald-400' : 'text-red-400'}`}>
              {passed ? 'Congratulations! You Passed!' : 'Better Luck Next Time'}
            </span>
          </div>

          <h2 className="text-lg text-gray-300 font-medium">{examTitle || 'Exam'}</h2>

          {/* Circular Score */}
          <div className="flex justify-center">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" strokeWidth="8" stroke="#1e293b" fill="none" />
                <circle
                  cx="50" cy="50" r="45" strokeWidth="8" fill="none"
                  stroke={passed ? '#10b981' : '#ef4444'}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-5xl font-black ${color}`}>{grade}</span>
                <span className="text-gray-400 text-xs mt-0.5">{label}</span>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Score', value: `${score}/${total}`, icon: '📊' },
              { label: 'Percentage', value: `${percentage}%`, icon: '📈' },
              { label: 'Violations', value: violationCount || 0, icon: '⚠' },
            ].map(s => (
              <div key={s.label} className="bg-dark-700/30 rounded-xl p-4 border border-dark-600/50">
                <div className="text-xl mb-1">{s.icon}</div>
                <div className="text-xl font-black text-white">{s.value}</div>
                <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Violation note */}
          {violationCount > 0 && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-left">
              <p className="text-red-400 text-sm font-semibold">⚠ Integrity Notice</p>
              <p className="text-gray-400 text-xs mt-1">
                {violationCount} suspicious event(s) were logged during this exam and reported to administrators.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Link to="/student" className="btn-secondary flex-1 text-center">
              ← Dashboard
            </Link>
            <button
              onClick={() => window.print()}
              className="btn-primary flex-1"
            >
              🖨 Print Result
            </button>
          </div>
        </div>

        {/* Performance Breakdown */}
        <div className="card mt-4 animate-slide-up">
          <h3 className="font-bold text-white mb-4">Performance Breakdown</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Correct Answers</span>
                <span className="text-emerald-400 font-bold">{score}</span>
              </div>
              <div className="bg-dark-700 rounded-full h-2">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000"
                  style={{ width: total > 0 ? `${(score / total) * 100}%` : '0%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Wrong Answers</span>
                <span className="text-red-400 font-bold">{total - score}</span>
              </div>
              <div className="bg-dark-700 rounded-full h-2">
                <div className="bg-red-500 h-full rounded-full transition-all duration-1000"
                  style={{ width: total > 0 ? `${((total - score) / total) * 100}%` : '0%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
