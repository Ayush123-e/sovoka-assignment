import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const EmployeeDashboard = () => {
  const { user, token, logout } = useAuth();
  const [evaluations, setEvaluations] = useState([]);
  const [activeEval, setActiveEval] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchScores = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/employees/my-performance', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch evaluations');
      }

      setEvaluations(data.data);
      if (data.data.length > 0) {
        setActiveEval(data.data[0]); // Set latest evaluation as active by default
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error loading scorecard details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScores();
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-900/30 backdrop-blur-md sticky top-0 z-10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-emerald-500/20 font-mono">
            PE
          </span>
          <span className="font-semibold text-lg tracking-wide hidden sm:inline-block">Employee Portal</span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-white">{user?.name}</p>
            <p className="text-xs text-emerald-400 capitalize">{user?.role}</p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-colors text-slate-300 hover:text-white text-sm font-medium rounded-xl"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Title */}
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Performance Summary</h1>
          <p className="text-slate-400 mt-1">Review your core metrics and feedback logs compiled by managers.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl text-sm flex items-center space-x-2">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          /* Skeleton Loader */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 h-80 animate-pulse"></div>
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 h-48 animate-pulse"></div>
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 h-36 animate-pulse"></div>
            </div>
          </div>
        ) : evaluations.length === 0 ? (
          /* Empty State */
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-16 text-center max-w-2xl mx-auto shadow-xl">
            <svg className="w-20 h-20 mx-auto text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-xl font-bold text-slate-350 text-slate-350 text-slate-300 mt-6">No Appraisals Logged</h3>
            <p className="text-slate-500 mt-2 max-w-md mx-auto text-sm leading-relaxed">
              Your manager has not logged any performance evaluations for you yet. As soon as a review is submitted, your dashboards will populate here.
            </p>
          </div>
        ) : (
          /* Content Layout */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Overall Score & History */}
            <div className="lg:col-span-1 space-y-6">
              {/* Highlight Card */}
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950/20 to-slate-900 border border-indigo-500/10 rounded-2xl p-8 shadow-xl text-center space-y-6 flex flex-col items-center">
                <span className="text-xs uppercase tracking-widest font-bold text-indigo-400">Overall Score</span>
                
                {/* Radial Circle Indicator */}
                <div className="relative flex items-center justify-center">
                  <svg className="w-36 h-36 transform -rotate-90">
                    <circle cx="72" cy="72" r="60" className="text-slate-800" strokeWidth="8" fill="transparent" stroke="currentColor" />
                    <circle
                      cx="72"
                      cy="72"
                      r="60"
                      className="text-indigo-500 transition-all duration-500"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray={376.8}
                      strokeDashoffset={376.8 - (376.8 * activeEval?.total_score) / 10}
                      strokeLinecap="round"
                      stroke="currentColor"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-4xl font-extrabold text-white font-mono">{activeEval?.total_score}</span>
                    <span className="text-slate-400 block text-xs mt-0.5">out of 10</span>
                  </div>
                </div>

                <div className="text-xs text-slate-400">
                  Last evaluated: {new Date(activeEval?.createdAt).toLocaleDateString()}
                </div>
              </div>

              {/* History List */}
              {evaluations.length > 1 && (
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <h4 className="text-sm font-bold text-white tracking-wide uppercase">Appraisal History</h4>
                  <div className="divide-y divide-slate-800/50 max-h-48 overflow-y-auto pr-1">
                    {evaluations.map((ev, idx) => (
                      <button
                        key={ev._id}
                        onClick={() => setActiveEval(ev)}
                        className={`w-full py-3 text-left flex justify-between items-center transition-colors hover:text-white ${
                          ev._id === activeEval?._id ? 'text-indigo-400' : 'text-slate-400'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold">Evaluation #{evaluations.length - idx}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {new Date(ev.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-semibold">{ev.total_score} / 10</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Metrics Breakdown & Feedback */}
            <div className="lg:col-span-2 space-y-6">
              {/* Detailed Breakdown */}
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-8 shadow-xl space-y-6">
                <h3 className="text-lg font-bold text-white">Metrics Breakdown</h3>
                
                <div className="space-y-6">
                  {/* Technical Metric */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-semibold text-slate-300">Technical Performance</span>
                      <span className="font-mono text-indigo-400 font-bold">{activeEval?.scores.technical} / 10</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${(activeEval?.scores.technical || 0) * 10}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Communication Metric */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-semibold text-slate-300">Communication & Collaboration</span>
                      <span className="font-mono text-violet-400 font-bold">{activeEval?.scores.communication} / 10</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-violet-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${(activeEval?.scores.communication || 0) * 10}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Punctuality Metric */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-semibold text-slate-300">Punctuality & Task Tracking</span>
                      <span className="font-mono text-purple-400 font-bold">{activeEval?.scores.punctuality} / 10</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-purple-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${(activeEval?.scores.punctuality || 0) * 10}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Qualitative Feedback */}
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-8 shadow-xl space-y-6">
                <h3 className="text-lg font-bold text-white">Manager's Feedback</h3>
                <div className="relative bg-slate-950/40 rounded-xl p-6 border border-slate-800">
                  {/* Decorative Quote Mark */}
                  <span className="absolute top-2 left-4 text-7xl text-slate-800 font-serif leading-none select-none">“</span>
                  <p className="text-slate-300 relative z-10 leading-relaxed text-sm italic pl-4">
                    {activeEval?.feedback}
                  </p>
                </div>
                
                {/* Evaluator Profile */}
                <div className="flex items-center space-x-3 pt-2">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold font-mono">
                    {activeEval?.manager_id?.name ? activeEval.manager_id.name[0] : 'M'}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">{activeEval?.manager_id?.name || 'Manager'}</p>
                    <p className="text-[10px] text-slate-500">Evaluated on {new Date(activeEval?.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default EmployeeDashboard;
