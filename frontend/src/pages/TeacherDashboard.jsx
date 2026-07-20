import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const TeacherDashboard = () => {
  const { user, token, logout } = useAuth();

  const [students, setStudents] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  // Score & Feedback States
  const [technical, setTechnical] = useState('5');
  const [communication, setCommunication] = useState('5');
  const [punctuality, setPunctuality] = useState('5');
  const [feedback, setFeedback] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Field validation errors
  const [fieldErrors, setFieldErrors] = useState({
    technical: '',
    communication: '',
    punctuality: '',
    feedback: '',
  });

  // Fetch students and evaluations
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [studentsRes, evalsRes] = await Promise.all([
        fetch('/api/evaluations/students', { headers }),
        fetch('/api/evaluations', { headers }),
      ]);

      const studentsData = await studentsRes.json();
      const evalsData = await evalsRes.json();

      if (!studentsRes.ok) throw new Error(studentsData.error || 'Failed to fetch students');
      if (!evalsRes.ok) throw new Error(evalsData.error || 'Failed to fetch evaluations');

      setStudents(studentsData.data);
      setEvaluations(evalsData.data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // Instant Validation Logic runs whenever inputs or feedback changes
  useEffect(() => {
    if (!isModalOpen) return;

    const errors = {
      technical: '',
      communication: '',
      punctuality: '',
      feedback: '',
    };

    const validateScore = (val, name) => {
      if (val === '') {
        return 'Score is required';
      }
      const num = Number(val);
      if (isNaN(num)) {
        return 'Must be a number';
      }
      if (num < 0 || num > 10) {
        return 'Score must be between 0 and 10';
      }
      return '';
    };

    errors.technical = validateScore(technical, 'technical');
    errors.communication = validateScore(communication, 'communication');
    errors.punctuality = validateScore(punctuality, 'punctuality');

    if (!feedback.trim()) {
      errors.feedback = 'Feedback comment cannot be empty';
    }

    setFieldErrors(errors);
  }, [technical, communication, punctuality, feedback, isModalOpen]);

  // Open modal for specific student
  const openEvaluationModal = (student) => {
    const existingEval = evaluations.find(
      (e) => e.student_id?._id === student._id || e.student_id === student._id
    );

    setSelectedStudent(student);
    if (existingEval) {
      setTechnical(String(existingEval.scores.technical));
      setCommunication(String(existingEval.scores.communication));
      setPunctuality(String(existingEval.scores.punctuality));
      setFeedback(existingEval.feedback);
    } else {
      setTechnical('5');
      setCommunication('5');
      setPunctuality('5');
      setFeedback('');
    }
    setSubmitError('');
    setIsModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedStudent(null);
  };

  // Submit evaluation
  const handleEvalSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    // Defensive check before sending request
    const hasErrors = Object.values(fieldErrors).some(err => err !== '');
    if (hasErrors) {
      setSubmitError('Please resolve all validation errors before submitting.');
      return;
    }

    setSubmitLoading(true);
    try {
      const response = await fetch('/api/evaluations/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          student_id: selectedStudent._id,
          scores: {
            technical: Number(technical),
            communication: Number(communication),
            punctuality: Number(punctuality),
          },
          feedback,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit evaluation');
      }

      await fetchData();
      closeModal();
    } catch (err) {
      setSubmitError(err.message || 'Submission failed');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Helper to match student status
  const getStudentStatus = (studentId) => {
    const found = evaluations.find(
      (e) => e.student_id?._id === studentId || e.student_id === studentId
    );
    return found ? { status: 'Evaluated', score: found.total_score } : { status: 'Pending', score: null };
  };

  const evaluatedCount = students.filter(s => getStudentStatus(s._id).status === 'Evaluated').length;
  const pendingCount = students.length - evaluatedCount;

  // Determine if form has active errors
  const isFormInvalid = Object.values(fieldErrors).some(err => err !== '');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-900 bg-slate-900/30 backdrop-blur-md sticky top-0 z-10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-indigo-500/20">
            SP
          </span>
          <span className="font-semibold text-lg tracking-wide hidden sm:inline-block">Evaluation Portal</span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-white">{user?.name}</p>
            <p className="text-xs text-indigo-400 capitalize">{user?.role}</p>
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
        {/* Title Section */}
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Teacher Dashboard</h1>
          <p className="text-slate-400 mt-1">Review student performance metrics and submit evaluations.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl text-sm flex items-center space-x-2">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-400">Total Students</p>
            <p className="text-3xl font-bold text-white mt-2">{loading ? '...' : students.length}</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-400">Evaluated</p>
            <p className="text-3xl font-bold text-emerald-400 mt-2">{loading ? '...' : evaluatedCount}</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-400">Pending Review</p>
            <p className="text-3xl font-bold text-amber-500 mt-2">{loading ? '...' : pendingCount}</p>
          </div>
        </div>

        {/* Students Table */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="px-6 py-5 border-b border-slate-800/60 bg-slate-900/30">
            <h3 className="text-lg font-bold text-white">Students Roster</h3>
          </div>

          {loading ? (
            /* Skeleton Loader */
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex items-center justify-between animate-pulse">
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-slate-800 rounded"></div>
                    <div className="h-3 w-48 bg-slate-800 rounded"></div>
                  </div>
                  <div className="h-8 w-24 bg-slate-800 rounded-xl"></div>
                </div>
              ))}
            </div>
          ) : students.length === 0 ? (
            /* Empty State */
            <div className="py-16 text-center">
              <svg className="w-16 h-16 mx-auto text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <h4 className="text-slate-300 font-semibold mt-4">No Students Found</h4>
              <p className="text-slate-500 text-sm mt-1">There are no students registered in the database yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-950/20">
                    <th className="px-6 py-4">Student Profile</th>
                    <th className="px-6 py-4">Evaluation Status</th>
                    <th className="px-6 py-4">Score</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {students.map((student) => {
                    const statusInfo = getStudentStatus(student._id);
                    return (
                      <tr key={student._id} className="hover:bg-slate-900/20 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-white">{student.name}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{student.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          {statusInfo.status === 'Evaluated' ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              Evaluated
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm text-slate-300">
                            {statusInfo.score !== null ? `${statusInfo.score} / 10` : '--'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => openEvaluationModal(student)}
                            className="px-4 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 bg-indigo-600/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-600 hover:text-white"
                          >
                            {statusInfo.status === 'Evaluated' ? 'Edit Evaluation' : 'Evaluate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Evaluation Form Modal */}
      {isModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-slide-up">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Evaluate Performance</h3>
                <p className="text-xs text-slate-400 mt-0.5">Student: {selectedStudent.name}</p>
              </div>
              <button
                onClick={closeModal}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800/80 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleEvalSubmit} className="p-6 space-y-5">
              {submitError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg flex items-center space-x-2">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>{submitError}</span>
                </div>
              )}

              {/* Sliders and Input Combo Grid */}
              <div className="space-y-4">
                
                {/* Technical Score */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-sm">
                    <label className="font-semibold text-slate-300">Technical Skills</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        value={technical}
                        onChange={(e) => setTechnical(e.target.value)}
                        className={`w-16 px-2 py-0.5 bg-slate-950 border rounded font-mono text-center text-sm font-bold focus:outline-none focus:ring-1 ${
                          fieldErrors.technical ? 'border-red-500 text-red-400 focus:ring-red-550' : 'border-slate-800 text-indigo-450 text-indigo-400 focus:ring-indigo-500'
                        }`}
                      />
                      <span className="text-slate-500 text-xs">/ 10</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={isNaN(Number(technical)) ? 0 : Number(technical)}
                    onChange={(e) => setTechnical(e.target.value)}
                    className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                  {fieldErrors.technical && (
                    <p className="text-[11px] text-red-400 font-semibold">{fieldErrors.technical}</p>
                  )}
                </div>

                {/* Communication Score */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-sm">
                    <label className="font-semibold text-slate-300">Communication</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        value={communication}
                        onChange={(e) => setCommunication(e.target.value)}
                        className={`w-16 px-2 py-0.5 bg-slate-950 border rounded font-mono text-center text-sm font-bold focus:outline-none focus:ring-1 ${
                          fieldErrors.communication ? 'border-red-500 text-red-400 focus:ring-red-550' : 'border-slate-800 text-indigo-455 text-indigo-400 focus:ring-indigo-500'
                        }`}
                      />
                      <span className="text-slate-500 text-xs">/ 10</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={isNaN(Number(communication)) ? 0 : Number(communication)}
                    onChange={(e) => setCommunication(e.target.value)}
                    className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                  {fieldErrors.communication && (
                    <p className="text-[11px] text-red-400 font-semibold">{fieldErrors.communication}</p>
                  )}
                </div>

                {/* Punctuality Score */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-sm">
                    <label className="font-semibold text-slate-300">Punctuality</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        value={punctuality}
                        onChange={(e) => setPunctuality(e.target.value)}
                        className={`w-16 px-2 py-0.5 bg-slate-950 border rounded font-mono text-center text-sm font-bold focus:outline-none focus:ring-1 ${
                          fieldErrors.punctuality ? 'border-red-500 text-red-400 focus:ring-red-550' : 'border-slate-800 text-indigo-455 text-indigo-400 focus:ring-indigo-500'
                        }`}
                      />
                      <span className="text-slate-500 text-xs">/ 10</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={isNaN(Number(punctuality)) ? 0 : Number(punctuality)}
                    onChange={(e) => setPunctuality(e.target.value)}
                    className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                  {fieldErrors.punctuality && (
                    <p className="text-[11px] text-red-400 font-semibold">{fieldErrors.punctuality}</p>
                  )}
                </div>

              </div>

              {/* Feedback Area */}
              <div className="space-y-1">
                <label className="block text-sm font-semibold text-slate-350 text-slate-300">Qualitative Feedback</label>
                <textarea
                  rows="3"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Provide constructive improvement points for the student..."
                  className={`w-full px-4 py-3 bg-slate-950/60 border rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 ${
                    fieldErrors.feedback && feedback !== '' ? 'border-red-500/60 focus:ring-red-500/50' : 'border-slate-800 focus:ring-indigo-500'
                  }`}
                />
                {fieldErrors.feedback && (
                  <p className="text-[11px] text-red-400 font-semibold">{fieldErrors.feedback}</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitLoading}
                  className="flex-1 py-3 border border-slate-800 hover:bg-slate-800 rounded-xl text-sm font-medium transition-colors text-slate-400 hover:text-white disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading || isFormInvalid}
                  className="flex-1 py-3 bg-indigo-650 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/35 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitLoading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Submit Score</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
