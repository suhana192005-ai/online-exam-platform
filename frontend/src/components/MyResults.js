import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const MyResults = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('user') || 'Student';

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/student/my-results', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setResults(res.data);
            } catch (err) {
                console.error("Fetch Error:", err);
                setError('Could not load results. Check if Backend is running.');
                if (err.response?.status === 401) navigate('/');
            } finally {
                setLoading(false);
            }
        };
        fetchResults();
    }, [token, navigate]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100 bg-dark text-white">
            <div className="spinner-border text-primary me-2"></div> <strong>Fetching Your History...</strong>
        </div>
    );

    return (
        <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
            
            {/* SIDEBAR */}
            <div className="bg-dark text-white p-3 shadow-lg d-flex flex-column" 
                 style={{ width: '260px', position: 'fixed', height: '100vh', zIndex: 1000 }}>
                <div className="text-center mb-4 pt-3">
                    <h4 className="fw-bold text-primary">🎓 QuizHub <span className="text-white">Pro</span></h4>
                    <hr className="border-secondary" />
                </div>
                <ul className="nav nav-pills flex-column mb-auto text-dark">
                    <li className="nav-item mb-2">
                        <Link to="/student-dashboard" className="nav-link text-white rounded-3">🏠 Dashboard</Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/my-results" className="nav-link text-white active rounded-3 shadow-sm">📊 My Results</Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/profile" className="nav-link text-white rounded-3">👤 My Profile</Link>
                    </li>
                </ul>
                <div className="mt-auto pb-4">
                    <hr className="border-secondary" />
                    <button className="btn btn-outline-danger w-100 rounded-pill fw-bold" onClick={handleLogout}>Logout 🚪</button>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="flex-grow-1" style={{ marginLeft: '260px', padding: '30px' }}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="fw-bold text-dark">Exam Performance History</h3>
                    <div className="bg-white px-4 py-2 rounded-pill shadow-sm border border-secondary">
                        <span className="text-dark small fw-bold">User: <span className="text-primary">{username}</span></span>
                    </div>
                </div>

                {error && <div className="alert alert-danger rounded-4 shadow-sm">{error}</div>}

                <div className="card shadow-sm border-0 rounded-4 overflow-hidden bg-white">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0 text-dark">
                            <thead className="table-light">
                                <tr>
                                    <th className="ps-4 py-3">Exam Title</th>
                                    <th>Date Taken</th>
                                    <th>Score</th>
                                    <th>Percentage</th>
                                    <th className="text-end pe-4">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.length > 0 ? results.map((res, i) => (
                                    <tr key={i}>
                                        <td className="ps-4 fw-bold">{res.exam_title}</td>
                                        <td className="text-muted">{res.date}</td>
                                        <td className="fw-bold">{res.score} / {res.total}</td>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <span className="me-2 small fw-bold">{res.percentage}%</span>
                                                <div className="progress flex-grow-1" style={{ height: '6px', maxWidth: '80px' }}>
                                                    <div className={`progress-bar ${res.percentage >= 40 ? 'bg-success' : 'bg-danger'}`} 
                                                         style={{ width: `${res.percentage}%` }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="text-end pe-4">
                                            <span className={`badge rounded-pill px-3 ${res.percentage >= 40 ? 'bg-success-subtle text-success border border-success' : 'bg-danger-subtle text-danger border border-danger'}`}>
                                                {res.percentage >= 40 ? 'PASS' : 'FAIL'}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="5" className="text-center py-5 text-muted">No history found. Complete an exam to see your results!</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyResults;