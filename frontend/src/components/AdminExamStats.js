import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminExamStats = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/admin/exam/${id}/stats`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                // Check your console (F12) to see if 'student_results' is here
                console.log("API Data:", res.data);
                setStats(res.data);
            } catch (err) {
                console.error("Error fetching stats:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [id, token]);

    // 🛑 STOP ERROR: This prevents 'map' from running on undefined data
    if (loading) return (
        <div className="text-center mt-5">
            <div className="spinner-border text-primary"></div>
            <p className="mt-2">Loading Student Results...</p>
        </div>
    );

    return (
        <div className="container py-4">
            <button className="btn btn-dark rounded-pill px-4 mb-4 fw-bold" onClick={() => navigate('/admin-dashboard')}>
                ← Back to Dashboard
            </button>

            <h2 className="text-dark fw-bold mb-4">Exam Stats: <span className="text-primary">{stats?.exam_title}</span></h2>

            {/* --- METRIC CARDS --- */}
            <div className="row g-4 mb-5 text-center">
                <div className="col-md-4">
                    <div className="card bg-dark text-white border-0 shadow rounded-4 p-4">
                        <h6 className="text-light opacity-75 text-uppercase small fw-bold">Total Attempts</h6>
                        <h2 className="display-4 fw-bold text-primary">{stats?.total_attempts || 0}</h2>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card bg-dark text-white border-0 shadow rounded-4 p-4">
                        <h6 className="text-light opacity-75 text-uppercase small fw-bold">Average Score</h6>
                        <h2 className="display-4 fw-bold text-success">
                            {stats?.average_score < 1 ? (stats.average_score * 100).toFixed(1) : stats?.average_score || 0}%
                        </h2>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card bg-dark text-white border-0 shadow rounded-4 p-4">
                        <h6 className="text-light opacity-75 text-uppercase small fw-bold">Passed Students</h6>
                        <h2 className="display-4 fw-bold text-info">{stats?.pass_count || 0}</h2>
                    </div>
                </div>
            </div>

            {/* --- STUDENT TABLE --- */}
            <div className="card shadow border-0 rounded-4 overflow-hidden">
                <div className="card-header bg-white p-4 border-bottom">
                    <h5 className="fw-bold mb-0">Student Leaderboard</h5>
                </div>
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th className="ps-4">Rank</th>
                                <th>Student Name</th>
                                <th>Score</th>
                                <th>Percentage</th>
                                <th className="text-end pe-4">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* 🛠️ IMPORTANT: Use stats.student_results to match the backend key */}
                            {stats?.student_results && stats.student_results.length > 0 ? (
                                stats.student_results.map((student, index) => (
                                    <tr key={index}>
                                        <td className="ps-4 text-muted">#{index + 1}</td>
                                        <td className="fw-bold text-dark">{student.student_name}</td>
                                        <td>{student.score} / {student.total}</td>
                                        <td style={{ width: '30%' }}>
                                            <div className="d-flex align-items-center">
                                                <div className="progress w-100 me-2" style={{ height: '8px' }}>
                                                    <div 
                                                        className={`progress-bar ${student.percentage >= 40 ? 'bg-success' : 'bg-danger'}`} 
                                                        style={{ width: `${student.percentage}%` }}
                                                    ></div>
                                                </div>
                                                <span className="small fw-bold">{student.percentage}%</span>
                                            </div>
                                        </td>
                                        <td className="text-end pe-4">
                                            <span className={`badge rounded-pill px-3 ${student.percentage >= 40 ? 'bg-success' : 'bg-danger'}`}>
                                                {student.percentage >= 40 ? 'PASSED' : 'FAILED'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center py-5 text-muted">
                                        No students have taken this exam yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminExamStats;