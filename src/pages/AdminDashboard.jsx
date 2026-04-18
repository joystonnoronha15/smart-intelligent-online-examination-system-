import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, getDocs, deleteDoc, doc, query, orderBy, where } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import Navbar from '../components/Navbar';

const tabs = ['Overview', 'Exams', 'Students', 'Results', 'Monitoring'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');
  const [exams, setExams] = useState([]);
  const [students, setStudents] = useState([]);
  const [results, setResults] = useState([]);
  const [suspiciousLogs, setSuspiciousLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [examSnap, userSnap, resultSnap, logSnap] = await Promise.all([
        getDocs(query(collection(db, 'exams'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'users'), where('role', '==', 'student'))),
        getDocs(query(collection(db, 'results'), orderBy('submittedAt', 'desc'))),
        getDocs(query(collection(db, 'suspicious_activity'), orderBy('createdAt', 'desc'))),
      ]);
      setExams(examSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setStudents(userSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setResults(resultSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setSuspiciousLogs(logSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteExam = async (examId) => {
    if (!window.confirm('Delete this exam?')) return;
    await deleteDoc(doc(db, 'exams', examId));
    setExams(prev => prev.filter(e => e.id !== examId));
  };

  const passRate = results.length > 0
    ? Math.round((results.filter(r => r.passed).length / results.length) * 100)
    : 0;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-dark-800/50 border-r border-dark-700/50 p-4 hidden lg:block">
          <div className="space-y-1 mt-4">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`sidebar-link w-full text-left ${activeTab === tab ? 'active' : ''}`}
              >
                <span>{tabIcon(tab)}</span>
                {tab}
              </button>
            ))}
            <hr className="border-dark-700 my-3" />
            <Link to="/admin/create-exam" className="sidebar-link w-full">
              <span>➕</span> Create Exam
            </Link>
          </div>
        </aside>

        {/* Mobile Tab Bar */}
        <div className="lg:hidden w-full overflow-x-auto border-b border-dark-700/50 bg-dark-800/50">
          <div className="flex gap-1 p-2">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeTab === tab ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Main content */}
        <main className="flex-1 p-6 max-w-5xl">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === 'Overview' && (
                <div className="animate-fade-in space-y-6">
                  <h2 className="text-2xl font-black text-white">Dashboard Overview</h2>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Total Exams', value: exams.length, icon: '📋', gradient: 'from-blue-600 to-indigo-600' },
                      { label: 'Students', value: students.length, icon: '👥', gradient: 'from-emerald-600 to-teal-600' },
                      { label: 'Submissions', value: results.length, icon: '📊', gradient: 'from-violet-600 to-purple-600' },
                      { label: 'Pass Rate', value: `${passRate}%`, icon: '🏆', gradient: 'from-amber-600 to-orange-600' },
                    ].map(stat => (
                      <div key={stat.label} className="card p-5 animate-slide-up">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center text-lg mb-3`}>
                          {stat.icon}
                        </div>
                        <div className="text-2xl font-black text-white">{stat.value}</div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5">{stat.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Recent Activity */}
                  <div className="card">
                    <h3 className="text-lg font-bold text-white mb-4">Recent Submissions</h3>
                    {results.slice(0, 5).length === 0 ? (
                      <p className="text-gray-500 text-sm">No submissions yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {results.slice(0, 5).map(r => (
                          <div key={r.id} className="flex items-center justify-between p-3 bg-dark-700/30 rounded-xl">
                            <div>
                              <p className="text-sm font-medium text-white">{r.userName || r.userId?.slice(0, 8)}</p>
                              <p className="text-xs text-gray-500">{r.examTitle || 'Exam'}</p>
                            </div>
                            <span className={`badge ${r.passed ? 'badge-green' : 'badge-red'}`}>
                              {r.percentage}% — {r.passed ? 'PASS' : 'FAIL'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'Exams' && (
                <div className="animate-fade-in space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black text-white">Manage Exams</h2>
                    <Link to="/admin/create-exam" className="btn-primary text-sm py-2 px-4">+ Create Exam</Link>
                  </div>
                  {exams.length === 0 ? (
                    <div className="card text-center py-12">
                      <p className="text-gray-400">No exams created yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {exams.map(exam => (
                        <div key={exam.id} className="card flex items-center justify-between gap-4">
                          <div>
                            <h3 className="font-bold text-white">{exam.title}</h3>
                            <p className="text-sm text-gray-500">{exam.questionCount || 0} questions · {exam.duration} min</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`badge ${exam.status === 'active' ? 'badge-green' : 'badge-yellow'}`}>
                              {exam.status}
                            </span>
                            <button
                              onClick={() => navigate(`/admin/create-exam?edit=${exam.id}`)}
                              className="text-xs text-blue-400 hover:text-blue-300 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => deleteExam(exam.id)}
                              className="text-xs text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'Students' && (
                <div className="animate-fade-in space-y-4">
                  <h2 className="text-2xl font-black text-white">Students ({students.length})</h2>
                  {students.length === 0 ? (
                    <div className="card text-center py-12"><p className="text-gray-400">No students registered.</p></div>
                  ) : (
                    <div className="card overflow-hidden p-0">
                      <table className="w-full text-sm">
                        <thead className="bg-dark-700/50">
                          <tr>
                            {['Name', 'Email', 'Joined'].map(h => (
                              <th key={h} className="text-left px-4 py-3 text-gray-400 font-semibold text-xs">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {students.map(s => (
                            <tr key={s.id} className="border-t border-dark-700/30 hover:bg-dark-700/20 transition-colors">
                              <td className="px-4 py-3 text-white font-medium">{s.name}</td>
                              <td className="px-4 py-3 text-gray-400">{s.email}</td>
                              <td className="px-4 py-3 text-gray-500">
                                {s.createdAt?.toDate?.()?.toLocaleDateString() || '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'Results' && (
                <div className="animate-fade-in space-y-4">
                  <h2 className="text-2xl font-black text-white">All Results</h2>
                  {results.length === 0 ? (
                    <div className="card text-center py-12"><p className="text-gray-400">No results yet.</p></div>
                  ) : (
                    <div className="card overflow-hidden p-0">
                      <table className="w-full text-sm">
                        <thead className="bg-dark-700/50">
                          <tr>
                            {['Student', 'Exam', 'Score', 'Status'].map(h => (
                              <th key={h} className="text-left px-4 py-3 text-gray-400 font-semibold text-xs">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {results.map(r => (
                            <tr key={r.id} className="border-t border-dark-700/30 hover:bg-dark-700/20 transition-colors">
                              <td className="px-4 py-3 text-white">{r.userName || r.userId?.slice(0,8)}</td>
                              <td className="px-4 py-3 text-gray-400">{r.examTitle || '—'}</td>
                              <td className="px-4 py-3 text-gray-300">{r.score}/{r.total} ({r.percentage}%)</td>
                              <td className="px-4 py-3">
                                <span className={`badge ${r.passed ? 'badge-green' : 'badge-red'}`}>
                                  {r.passed ? 'PASS' : 'FAIL'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'Monitoring' && (
                <div className="animate-fade-in space-y-4">
                  <h2 className="text-2xl font-black text-white">Suspicious Activity Log</h2>
                  {suspiciousLogs.length === 0 ? (
                    <div className="card text-center py-12">
                      <div className="text-4xl mb-2">🛡</div>
                      <p className="text-gray-400">No suspicious activity detected. All clear!</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {suspiciousLogs.map(log => (
                        <div key={log.id} className="card p-4 flex items-center gap-4 border-l-4 border-red-500/50">
                          <div className={`text-xl ${severityIcon(log.type)}`}>
                            {severityEmoji(log.type)}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-white">{log.type?.replace(/_/g, ' ')}</p>
                            <p className="text-xs text-gray-500">User: {log.userId?.slice(0,8)} · Exam: {log.examId?.slice(0,8)}</p>
                          </div>
                          <span className="text-xs text-gray-500 shrink-0">
                            {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}




function tabIcon(tab) {
  const icons = {
    Overview: '📊',
    Exams: '📋',
    Students: '👥',
    Results: '🏆',
    Monitoring: '🛡',
  };
  return icons[tab] || '•';
}

function severityEmoji(type) {
  const map = {
    TAB_SWITCH: '🔀',
    WINDOW_BLUR: '👁',
    RIGHT_CLICK: '🖱',
    COPY_ATTEMPT: '📋',
    NO_FACE: '😶',
    MULTIPLE_FACES: '👥',
    DEVTOOLS_ATTEMPT: '🔧',
  };
  return map[type] || '⚠';
}

function severityIcon(type) {
  if (['NO_FACE', 'MULTIPLE_FACES', 'TAB_SWITCH', 'DEVTOOLS_ATTEMPT'].includes(type)) return 'text-red-400';
  return 'text-yellow-400';
}
