import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Results() {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!token) {
            navigate('/');
            return;
        }

        axios.get('http://localhost:5000/api/student/my-results', {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => {
            setResults(res.data);
            setLoading(false);
        })
        .catch(err => {
            console.error("Error fetching results:", err);
            setLoading(false);
        });
    }, [token, navigate]);

    // 🛠️ NEW HELPER FUNCTION: Categorizes exams based on key terms in their titles
    const getExamCategory = (title) => {
        const lowerTitle = title.toLowerCase();
        if (lowerTitle.includes('programming') || lowerTitle.includes('python') || lowerTitle.includes('c ')) return 'Programming';
        if (lowerTitle.includes('science')) return 'Science';
        if (lowerTitle.includes('operating') || lowerTitle.includes('os') || lowerTitle.includes('network')) return 'Systems';
        if (lowerTitle.includes('security') || lowerTitle.includes('cyber')) return 'CyberSecurity';
        return 'General';
    };

    return (
        <div className="container mt-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="text-primary fw-bold mb-0">🏆 My Exam History</h2>
                <button 
                    className="btn btn-outline-primary fw-bold" 
                    onClick={() => navigate('/student-dashboard')}
                >
                    &larr; Back to Dashboard
                </button>
            </div>

            {/* 📊 Performance Summary Cards */}
            {!loading && results.length > 0 && (
                <div className="row g-4 mb-5 mt-1 text-dark">
                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm rounded-4 bg-white p-3 h-100" style={{ borderLeft: '5px solid #4A7DF0' }}>
                            <div className="d-flex align-items-center gap-3">
                                <div className="p-3 rounded-circle" style={{ backgroundColor: '#F0F4FF', fontSize: '1.4rem' }}>📝</div>
                                <div>
                                    <h6 className="text-muted small fw-bold text-uppercase mb-1" style={{ letterSpacing: '0.5px' }}>Total Assessments</h6>
                                    <h4 className="fw-bold mb-0" style={{ color: '#25182E' }}>{results.length} Exams</h4>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm rounded-4 bg-white p-3 h-100" style={{ borderLeft: '5px solid #2ecc71' }}>
                            <div className="d-flex align-items-center gap-3">
                                <div className="p-3 rounded-circle" style={{ backgroundColor: '#E8F8F0', fontSize: '1.4rem' }}>🎯</div>
                                <div>
                                    <h6 className="text-muted small fw-bold text-uppercase mb-1" style={{ letterSpacing: '0.5px' }}>Clearance Rate</h6>
                                    <h4 className="fw-bold mb-0" style={{ color: '#25182E' }}>
                                        {Math.round((results.filter(r => r.percentage >= 50).length / results.length) * 100)}%
                                    </h4>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm rounded-4 bg-white p-3 h-100" style={{ borderLeft: '5px solid #9055FF' }}>
                            <div className="d-flex align-items-center gap-3">
                                <div className="p-3 rounded-circle" style={{ backgroundColor: '#F4EDFF', fontSize: '1.4rem' }}>💻</div>
                                <div>
                                    <h6 className="text-muted small fw-bold text-uppercase mb-1" style={{ letterSpacing: '0.5px' }}>Top Domain</h6>
                                    <h4 className="fw-bold mb-0" style={{ color: '#25182E' }}>Programming</h4>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="text-center mt-5">
                    <div className="spinner-border text-primary"></div>
                </div>
            ) : results.length === 0 ? (
                <div className="alert alert-info text-center shadow-sm">You haven't taken any exams yet!</div>
            ) : (
                <div className="row">
                    {results.map((r, i) => (
                        <div key={i} className="col-md-6 mb-4">
                            <div className="card shadow-sm border-0 rounded-4 h-100">
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <h5 className="fw-bold text-dark mb-0">{r.exam_title}</h5>
                                        {/* 🛠️ UPDATED: Category Badge is now dynamically processed from the helper function */}
                                        <span className="badge bg-light text-secondary border">
                                            Domain: {getCategory(r.exam_title)}
                                        </span>
                                    </div>
                                    <p className="text-muted small mb-3">📅 Taken on: {r.date}</p>
                                    
                                    {/* Breakdown Section */}
                                    <div className="bg-light p-3 rounded-3 mb-3 text-dark">
                                        <div className="d-flex justify-content-between small mb-1">
                                            <span>Correct Answers:</span>
                                            <span className="fw-bold">{r.score}</span>
                                        </div>
                                        <div className="d-flex justify-content-between small">
                                            <span>Total Questions:</span>
                                            <span className="fw-bold">{r.total}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="d-flex justify-content-between align-items-center border-top pt-3">
                                        <span className="fw-bold fs-5 text-dark">
                                            Grade: {r.percentage >= 80 ? 'A+' : r.percentage >= 50 ? 'B' : 'C'}
                                        </span>
                                        <span className={`badge p-2 px-3 fs-6 ${r.percentage >= 50 ? 'bg-success' : 'bg-danger'}`}>
                                            {r.percentage >= 50 ? 'PASSED' : 'FAILED'} ({r.percentage}%)
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Results;