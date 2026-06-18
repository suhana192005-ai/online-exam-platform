import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const StudentList = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const adminName = localStorage.getItem('user');

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                // 🛠️ Fetching the list of students from your admin API
                const res = await axios.get('http://localhost:5000/api/admin/students', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStudents(res.data);
            } catch (err) {
                console.error("Error fetching students:", err);
                if (err.response?.status === 401) navigate('/');
            } finally {
                setLoading(false);
            }
        };
        fetchStudents();
    }, [token, navigate]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100 bg-dark text-white">
            <div className="spinner-border text-primary me-2"></div> <strong>Loading Students...</strong>
        </div>
    );

    return (
        <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
            
            {/* --- 1. FIXED LEFT SIDEBAR (Matching Admin Dashboard) --- */}
            <div className="bg-dark text-white p-3 shadow-lg d-flex flex-column" 
                 style={{ width: '260px', position: 'fixed', height: '100vh', zIndex: 1000 }}>
                
                <div className="text-center mb-4 pt-3">
                    <h4 className="fw-bold text-primary">🛠️ QuizHub <span className="text-white">Admin</span></h4>
                    <hr className="border-secondary" />
                </div>

                <ul className="nav nav-pills flex-column mb-auto">
                    <li className="nav-item mb-2">
                        <Link to="/admin-dashboard" className="nav-link text-white rounded-3">
                            🏠 Dashboard
                        </Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/admin/create-exam" className="nav-link text-white rounded-3">
                            ➕ Create Exam
                        </Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/admin/students" className="nav-link text-white active rounded-3 shadow-sm">
                            👥 Student List
                        </Link>
                    </li>
                </ul>

                <div className="mt-auto pb-4">
                    <hr className="border-secondary" />
                    <button className="btn btn-outline-danger w-100 rounded-pill fw-bold" onClick={handleLogout}>
                        Logout 🚪
                    </button>
                </div>
            </div>

            {/* --- 2. MAIN CONTENT AREA --- */}
            <div className="flex-grow-1" style={{ marginLeft: '260px', padding: '30px' }}>
                
                {/* HEADER */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="fw-bold text-dark">Registered Students</h3>
                    <div className="bg-white px-4 py-2 rounded-pill shadow-sm border border-secondary">
                        <span className="text-dark small fw-bold">Admin: <span className="text-primary">{adminName}</span></span>
                    </div>
                </div>

                {/* STUDENT TABLE CARD */}
                <div className="card shadow-sm border-0 rounded-4 overflow-hidden bg-white">
                    <div className="card-header bg-white p-4 border-bottom">
                        <div className="d-flex justify-content-between align-items-center">
                            <h5 className="fw-bold mb-0 text-dark">Student Directory</h5>
                            <span className="badge bg-primary rounded-pill px-3">{students.length} Total</span>
                        </div>
                    </div>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="ps-4">#</th>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th className="text-end pe-4">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.length > 0 ? students.map((student, index) => (
                                    <tr key={student.id}>
                                        <td className="ps-4 text-muted">{index + 1}</td>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <div className="bg-info text-white rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '35px', height: '35px', fontWeight: 'bold' }}>
                                                    {student.username.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="fw-bold text-dark">{student.username}</span>
                                            </div>
                                        </td>
                                        <td className="text-secondary">{student.email || 'N/A'}</td>
                                        <td>
                                            <span className="badge bg-light text-dark border px-3">Student</span>
                                        </td>
                                        <td className="text-end pe-4">
                                            <span className="text-success small fw-bold">● Active</span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="5" className="text-center py-5 text-muted">
                                            No students have registered yet.
                                        </td>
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

export default StudentList;