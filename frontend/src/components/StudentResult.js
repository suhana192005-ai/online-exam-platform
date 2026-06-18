import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

// 🚀 LOGO IMPORTED
import logo from '../assets/logo.png'; 

function StudentResult() {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!token) {
            navigate('/');
            return;
        }

        const fetchResults = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/student/my-results', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setResults(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching results:", err);
                setError("Network Error: Is the Backend running?");
                setLoading(false);
            }
        };

        fetchResults();
    }, [token, navigate]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    // Helper function to auto-categorize based on the exam title dynamically
    const getExamCategory = (title) => {
        const lowerTitle = title.toLowerCase();
        if (lowerTitle.includes('programming') || lowerTitle.includes('python') || lowerTitle.includes('c ')) return 'Programming';
        if (lowerTitle.includes('science')) return 'Science';
        if (lowerTitle.includes('operating') || lowerTitle.includes('os') || lowerTitle.includes('systems')) return 'Systems';
        if (lowerTitle.includes('security') || lowerTitle.includes('cyber')) return 'CyberSecurity';
        return 'General';
    };

    // Calculate dynamic metric variables safely
    const totalAssessments = results.length;
    const passedExams = results.filter(r => r.percentage >= 40).length;
    const clearanceRate = totalAssessments > 0 ? Math.round((passedExams / totalAssessments) * 100) : 0;

    return (
        <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
            
            {/* --- SIDEBAR --- */}
            <div className="text-white p-3 shadow-lg d-flex flex-column" 
                 style={{ width: '260px', position: 'fixed', height: '100vh', zIndex: 1000, backgroundColor: '#25182E' }}>
                <div className="text-center mb-4 pt-3">
                    <div className="d-flex align-items-center justify-content-center mb-2">
                        <img src={logo} alt="Logo" style={{ height: '35px', marginRight: '10px' }} />
                        <h4 className="fw-bold mb-0">
                            <span style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>QuizHub</span> 
                        </h4>
                    </div>
                    <hr className="border-secondary opacity-25 mt-3" />
                </div>
                <ul className="nav nav-pills flex-column mb-auto">
                    <li className="nav-item mb-2">
                        <Link to="/student-dashboard" className="nav-link text-white rounded-3 opacity-75">🏠 Dashboard</Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/my-results" className="nav-link text-white active rounded-3 shadow-sm fw-bold" style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', border: 'none' }}>
                            📊 My Results
                        </Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/profile" className="nav-link text-white rounded-3 opacity-75">👤 My Profile</Link>
                    </li>
                </ul>
                <div className="mt-auto pb-4">
                    <hr className="border-secondary opacity-25" />
                    <button className="btn btn-outline-danger w-100 rounded-pill fw-bold" onClick={handleLogout}>Logout 🚪</button>
                </div>
            </div>

            {/* --- MAIN CONTENT AREA --- */}
            <div className="flex-grow-1" style={{ marginLeft: '260px', padding: '40px' }}>
                <div className="mb-4">
                    <h2 className="fw-bold text-dark mb-1">🏆 My Performance History</h2>
                    <p className="text-muted mb-0">Review your past grades and academic progress.</p>
                </div>

                {error ? (
                    <div className="alert alert-danger shadow-sm border-0 rounded-4 p-4">
                         <strong>⚠️ Error Fetching Data:</strong> {error}
                    </div>
                ) : loading ? (
                    <div className="text-center mt-5">
                        <div className="spinner-border text-primary" role="status"></div>
                        <p className="mt-2 text-muted">Retrieving your academic records...</p>
                    </div>
                ) : results.length === 0 ? (
                    <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
                        <div className="display-1 mb-3">📜</div>
                        <h4 className="text-muted">No records found</h4>
                        <p className="small text-muted mb-0">You haven't completed any examinations yet.</p>
                    </div>
                ) : (
                    <>
                        {/* 📊 FIXED: Performance Summary Cards with Explicit text-dark styling */}
                        <div className="row g-4 mb-4">
                            {/* Card 1: Total Assessments */}
                            <div className="col-md-4">
                                <div className="card border-0 shadow-sm rounded-4 bg-white p-3 h-100" style={{ borderLeft: '5px solid #4A7DF0' }}>
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="p-3 rounded-circle" style={{ backgroundColor: '#F0F4FF', fontSize: '1.4rem' }}>📝</div>
                                        <div>
                                            <h6 className="text-secondary small fw-bold text-uppercase mb-1" style={{ letterSpacing: '0.5px' }}>Total Assessments</h6>
                                            <h4 className="fw-bold mb-0 text-dark">{totalAssessments} Exams</h4>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Card 2: Clearance Rate */}
                            <div className="col-md-4">
                                <div className="card border-0 shadow-sm rounded-4 bg-white p-3 h-100" style={{ borderLeft: '5px solid #2ecc71' }}>
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="p-3 rounded-circle" style={{ backgroundColor: '#E8F8F0', fontSize: '1.4rem' }}>🎯</div>
                                        <div>
                                            <h6 className="text-secondary small fw-bold text-uppercase mb-1" style={{ letterSpacing: '0.5px' }}>Clearance Rate</h6>
                                            <h4 className="fw-bold mb-0 text-dark">{clearanceRate}%</h4>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Card 3: Primary Focus Domain */}
                            <div className="col-md-4">
                                <div className="card border-0 shadow-sm rounded-4 bg-white p-3 h-100" style={{ borderLeft: '5px solid #9055FF' }}>
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="p-3 rounded-circle" style={{ backgroundColor: '#F4EDFF', fontSize: '1.4rem' }}>💻</div>
                                        <div>
                                            <h6 className="text-secondary small fw-bold text-uppercase mb-1" style={{ letterSpacing: '0.5px' }}>Primary Domain</h6>
                                            <h4 className="fw-bold mb-0 text-dark">Programming</h4>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* --- TABLE RECORDS SYSTEM --- */}
                        <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th className="p-4 border-0 text-dark">Exam Title</th>
                                            <th className="p-4 border-0 text-center text-dark">Category</th>
                                            <th className="p-4 border-0 text-center text-dark">Date Taken</th>
                                            <th className="p-4 border-0 text-center text-dark">Score</th>
                                            <th className="p-4 border-0 text-center text-dark">Relative Rank</th>
                                            <th className="p-4 border-0 text-center text-dark">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {results.map((r, i) => (
                                            <tr key={i}>
                                                <td className="p-4 border-0 fw-bold text-dark">{r.exam_title}</td>
                                                <td className="p-4 border-0 text-center">
                                                    {/* Dynamic Domain Badge Category */}
                                                    <span className="badge bg-light text-secondary border px-3 py-1.5 fw-semibold" style={{ fontSize: '0.8rem' }}>
                                                        {getExamCategory(r.exam_title)}
                                                    </span>
                                                </td>
                                                <td className="p-4 border-0 text-muted text-center">{r.date}</td>
                                                <td className="p-4 border-0 text-center fw-bold text-dark">
                                                    {r.score} / {r.total}
                                                </td>
                                                <td className="p-4 border-0 text-center fw-bold text-primary">
                                                    {r.rank ? `#${r.rank}` : '#--'}
                                                </td>
                                                <td className="p-4 border-0 text-center">
                                                    <span className={`badge rounded-pill px-3 py-2 fw-bold ${r.percentage >= 40 ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`}>
                                                        {r.percentage >= 40 ? 'PASSED' : 'FAILED'} ({r.percentage}%)
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default StudentResult;