import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ExamCard({ exam, onStart, showScore, result }) {
  const navigate = useNavigate();

  const statusColor = {
    active: 'badge-green',
    inactive: 'badge-red',
    draft: 'badge-yellow',
  };

  return (
    <div className="card-hover animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/20 flex items-center justify-center">
          <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        </div>
        <span className={`badge ${statusColor[exam.status] || 'badge-blue'}`}>
          {exam.status || 'Active'}
        </span>
      </div>

      {/* Content */}
      <h3 className="text-lg font-bold text-white mb-1 line-clamp-1">{exam.title}</h3>
      <p className="text-sm text-gray-400 mb-4 line-clamp-2">{exam.description || 'No description provided.'}</p>

      {/* Meta */}
      <div className="flex items-center gap-4 text-xs text-gray-500 mb-5">
        <span className="flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {exam.duration} min
        </span>
        <span className="flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
          </svg>
          {exam.questionCount || 0} Questions
        </span>
      </div>

      {/* Score (if completed) */}
      {showScore && result && (
        <div className={`rounded-xl p-3 mb-4 text-center ${
          result.passed ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'
        }`}>
          <p className="text-sm font-semibold">
            Score: <span className={result.passed ? 'text-emerald-400' : 'text-red-400'}>
              {result.score}/{result.total} ({result.percentage}%)
            </span>
          </p>
          <p className={`text-xs font-bold ${result.passed ? 'text-emerald-400' : 'text-red-400'}`}>
            {result.passed ? '✅ PASSED' : '❌ FAILED'}
          </p>
        </div>
      )}

      {/* Action */}
      {onStart && !showScore && (
        <button
          onClick={() => onStart(exam.id)}
          className="btn-primary w-full text-sm py-2.5"
        >
          Start Exam →
        </button>
      )}
      {showScore && result && (
        <button
          onClick={() => navigate(`/result/${exam.id}`)}
          className="btn-secondary w-full text-sm py-2.5"
        >
          View Details
        </button>
      )}
    </div>
  );
}
