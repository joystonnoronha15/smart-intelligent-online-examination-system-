import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import ExamCard from '../components/ExamCard';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch active exams
        const examSnap = await getDocs(query(collection(db, 'exams'), where('status', '==', 'active')));
        const examList = examSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        setExams(examList);

        // Fetch student results
        const resultSnap = await getDocs(query(collection(db, 'results'), where('userId', '==', user.uid)));
        const resultMap = {};
        resultSnap.docs.forEach(d => { resultMap[d.data().examId] = d.data(); });
        setResults(resultMap);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleStart = (examId) => {
    navigate(`/exam/${examId}`);
  };

  const completedExams = exams.filter(e => results[e.id]);
  const pendingExams = exams.filter(e => !results[e.id]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-black text-white">Student Dashboard</h1>
          <p className="text-gray-400 mt-1">Welcome back! Here are your available exams.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Available', value: pendingExams.length, icon: '📋', color: 'blue' },
            { label: 'Completed', value: completedExams.length, icon: '✅', color: 'green' },
            { label: 'Passed', value: Object.values(results).filter(r => r.passed).length, icon: '🏆', color: 'yellow' },
            { label: 'Total Exams', value: exams.length, icon: '📊', color: 'purple' },
          ].map(stat => (
            <div key={stat.label} className="card text-center p-4 animate-slide-up">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-2xl font-black text-white">{stat.value}</div>
              <div className="text-xs text-gray-500 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Available Exams */}
            {pendingExams.length > 0 && (
              <section className="mb-10">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-gradient-to-b from-blue-500 to-indigo-500 rounded-full" />
                  Available Exams
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pendingExams.map(exam => (
                    <ExamCard key={exam.id} exam={exam} onStart={handleStart} />
                  ))}
                </div>
              </section>
            )}

            {/* Completed Exams */}
            {completedExams.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full" />
                  Completed Exams
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {completedExams.map(exam => (
                    <ExamCard key={exam.id} exam={exam} showScore result={results[exam.id]} />
                  ))}
                </div>
              </section>
            )}

            {exams.length === 0 && (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">📭</div>
                <h3 className="text-xl font-bold text-gray-400">No exams available</h3>
                <p className="text-gray-600 mt-1 text-sm">Check back later for upcoming exams.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
