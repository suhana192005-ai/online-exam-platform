import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

import logo from '../assets/logo.png'; 
import { jsPDF } from 'jspdf';

const StudentList = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const adminName = localStorage.getItem('user');

    useEffect(() => {
        const fetchStudents = async () => {
            try {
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

    const handleDeleteStudent = async (studentId) => {
        if (window.confirm("Are you sure you want to delete this student?")) {
            try {
                await axios.delete(`http://localhost:5000/api/admin/students/${studentId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStudents(students.filter(student => student.id !== studentId));
            } catch (err) {
                console.error("Error deleting student:", err);
                alert("Failed to delete student. Please try again.");
            }
        }
    };

    const handleToggleStatus = async (studentId) => {
        try {
            const res = await axios.post(`http://localhost:5000/api/admin/toggle-student-status/${studentId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setStudents(students.map(student => 
                student.id === studentId ? { ...student, is_active: res.data.is_active } : student
            ));
        } catch (err) {
            console.error("Error toggling status:", err);
            alert("Failed to update status.");
        }
    };

    const downloadDossier = (student) => {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        const primaryNavy = '#25182E';
        const accentPurple = '#9055FF';
        const darkText = '#2c3e50';
        const lightText = '#7f8c8d';

        doc.setFillColor(37, 24, 46); 
        doc.rect(0, 0, 210, 40, 'F');

        doc.setTextColor('#FFFFFF');
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(24);
        doc.text("QUIZHUB ACADEMIC SYSTEM", 20, 26);
        
        doc.setFont("Helvetica", "normal");
        doc.setFontSize(10);
        doc.text("Official Student Cumulative Record Dossier", 20, 33);

        doc.setTextColor(lightText);
        doc.setFontSize(9);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 140, 52);

        doc.setDrawColor('#E0E0E0');
        doc.setFillColor('#F9F9F9');
        doc.roundedRect(20, 58, 170, 42, 3, 3, 'FD');

        doc.setTextColor(primaryNavy);
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(14);
        doc.text("STUDENT ACCOUNT PROFILE", 26, 68);

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor(darkText);
        doc.text(`Full Username:   ${student.username}`, 26, 78);
        doc.text(`Email Address:   ${student.email || 'N/A'}`, 26, 85);
        doc.text(`Account Status:  ${student.is_active !== false ? 'ACTIVE / FULL ACCESS' : 'LOCKED'}`, 26, 92);

        doc.setTextColor(primaryNavy);
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(14);
        doc.text("CUMULATIVE PERFORMANCE METRICS", 20, 118);

        doc.setFillColor('#F0F4FF');
        doc.roundedRect(20, 124, 52, 28, 2, 2, 'F');
        doc.setTextColor('#4A7DF0');
        doc.setFontSize(10);
        doc.text("EXAMS TAKEN", 24, 132);
        doc.setFontSize(16);
        doc.text(String(student.total_exams || 0), 24, 144);

        doc.setFillColor('#F4EDFF');
        doc.roundedRect(79, 124, 52, 28, 2, 2, 'F');
        doc.setTextColor(accentPurple);
        doc.setFontSize(10);
        doc.text("OVERALL PERCENTAGE", 83, 132);
        doc.setFontSize(16);
        doc.text(`${student.cgpa || 'N/A'}%`, 83, 144);

        doc.setFillColor('#E8F8F0');
        doc.roundedRect(138, 124, 52, 28, 2, 2, 'F');
        doc.setTextColor('#2ecc71');
        doc.setFontSize(10);
        doc.text("FEE GATEWAY", 142, 132);
        doc.setFontSize(13);
        doc.text(String(student.fee_status || 'PAID'), 142, 144);

        doc.setDrawColor('#ECECEC');
        doc.line(20, 164, 190, 164);

        doc.setTextColor(darkText);
        doc.setFontSize(11);
        doc.setFont("Helvetica", "bold");
        doc.text("Academic Extreme Profiles:", 20, 174);
        
        doc.setFont("Helvetica", "normal");
        doc.text(`• Peak Performance Course:  ${student.highest_subject || 'N/A'} ${student.highest_score ? `(${student.highest_score}%)` : ''}`, 24, 184);
        doc.text(`• Minimum Performance Course: ${student.lowest_subject || 'N/A'} ${student.lowest_score ? `(${student.lowest_score}%)` : ''}`, 24, 192);

        doc.line(20, 260, 190, 260);
        doc.setTextColor(lightText);
        doc.setFontSize(9);
        doc.text("This dossier is a system-generated summary compiled from relational ledger records.", 20, 268);
        doc.text("QuizHub Examination Management Infrastructure Component.", 20, 273);

        doc.save(`Dossier_${student.username}_Transcript.pdf`);
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100 bg-dark text-white">
            <div className="spinner-border text-primary me-2"></div> <strong>Loading Students...</strong>
        </div>
    );

    return (
        <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
            
            {/* --- 1. FIXED LEFT SIDEBAR --- */}
            <div className="text-white p-3 shadow-lg d-flex flex-column" 
                 style={{ width: '260px', position: 'fixed', height: '100vh', zIndex: 1000, backgroundColor: '#25182E' }}>
                
                <div className="text-center mb-4 pt-3">
                    <div className="d-flex align-items-center justify-content-center mb-2">
                        <img src={logo} alt="QuizHub Logo" style={{ height: '35px', marginRight: '10px' }} />
                        <h4 className="fw-bold mb-0"> 
                            <span style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>QuizHub</span> 
                            <span className="text-white"> </span>
                        </h4>
                    </div>
                    <hr className="border-secondary opacity-25 mt-3" />
                </div>

                <ul className="nav nav-pills flex-column mb-auto">
                    <li className="nav-item mb-2">
                        <Link to="/admin-dashboard" className="nav-link text-white rounded-3 opacity-75">
                            🏠 Dashboard
                        </Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/admin/create-exam" className="nav-link text-white rounded-3 opacity-75">
                            ➕ Create Exam
                        </Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/admin/students" className="nav-link text-white active rounded-3 shadow-sm fw-bold" style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', border: 'none' }}>
                            👥 Student List
                        </Link>
                    </li>
                </ul>

                <div className="mt-auto pb-4">
                    <hr className="border-secondary opacity-25" />
                    <button className="btn btn-outline-danger w-100 rounded-pill fw-bold" onClick={handleLogout}>
                        Logout 🚪
                    </button>
                </div>
            </div>

            {/* --- 2. MAIN CONTENT AREA --- */}
            <div className="flex-grow-1" style={{ marginLeft: '260px', padding: '30px' }}>
                
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="fw-bold text-dark">Registered Students</h3>
                    <div className="bg-white px-4 py-2 rounded-pill shadow-sm border border-secondary">
                        <span className="text-dark small fw-bold">Admin: <span className="text-primary">{adminName}</span></span>
                    </div>
                </div>

                <div className="card shadow-sm border-0 rounded-4 overflow-hidden bg-white">
                    <div className="card-header bg-white p-4 border-bottom">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <h5 className="fw-bold mb-0 text-dark">Student Directory & Academic Ledger</h5>
                                <p className="mb-0 small text-muted mt-1">Comprehensive registry tracking metrics, extremes, and institutional standing.</p>
                            </div>
                            <span className="badge rounded-pill px-3" style={{ background: '#4A7DF0' }}>{students.length} Total</span>
                        </div>
                    </div>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0" style={{ minWidth: '1100px' }}>
                            <thead className="table-light text-uppercase fs-7 text-muted" style={{ fontSize: '0.85rem' }}>
                                <tr>
                                    <th className="ps-4 py-3">Student</th>
                                    <th className="py-3 text-center">Exams</th>
                                    <th className="py-3">Highest Subject</th>
                                    <th className="py-3">Lowest Subject</th>
                                    <th className="py-3 text-center">Percentage</th>
                                    <th className="py-3 text-center">Fee Status</th>
                                    <th className="py-3 text-center">Account Access</th>
                                    <th className="text-end pe-4 py-3">Archive Operations</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.length > 0 ? students.map((student) => (
                                    <tr key={student.id}>
                                        <td className="ps-4">
                                            <div className="d-flex align-items-center">
                                                <div className="text-white rounded-circle d-flex justify-content-center align-items-center me-3 shadow-sm" 
                                                     style={{ width: '40px', height: '40px', fontWeight: 'bold', background: 'linear-gradient(135deg, #4A7DF0 0%, #9055FF 100%)' }}>
                                                    {student.username.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="fw-bold text-dark">{student.username}</div>
                                                    <div className="text-secondary small">{student.email || 'N/A'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        
                                        <td className="text-center fw-medium text-muted">
                                            {student.total_exams || '0'}
                                        </td>
                                        
                                        <td>
                                            <div className="fw-semibold text-dark small">{student.highest_subject || 'N/A'}</div>
                                            <div className="text-success small fw-bold">{student.highest_score ? `(${student.highest_score}%)` : ''}</div>
                                        </td>
                                        
                                        <td>
                                            <div className="fw-semibold text-dark small">{student.lowest_subject || 'N/A'}</div>
                                            <div className="text-danger small fw-bold">{student.lowest_score ? `(${student.lowest_score}%)` : ''}</div>
                                        </td>
                                        
                                        <td className="text-center fw-bold" style={{ color: '#9055FF' }}>
                                            {student.cgpa ? `${student.cgpa}%` : 'N/A'}
                                        </td>

                                        {/* 🛠️ UPDATED: Conditional display for Fee Status */}
                                        <td className="text-center">
                                            {student.fee_status === 'PAID' ? (
                                                <span className="badge rounded-pill px-3 py-1 text-uppercase" 
                                                      style={{ backgroundColor: '#e8f8f0', color: '#2ecc71', fontSize: '0.75rem', fontWeight: '700' }}>
                                                    ● PAID
                                                </span>
                                            ) : (
                                                <span className="text-muted small">NOT PAID</span>
                                            )}
                                        </td>
                                        
                                        <td className="text-center">
                                            <button 
                                                onClick={() => handleToggleStatus(student.id)}
                                                className={`btn btn-sm rounded-pill fw-bold ${student.is_active !== false ? 'text-success border-success' : 'text-secondary border-secondary'}`}
                                                style={{ background: 'transparent', padding: '2px 12px', fontSize: '0.8rem', transition: 'all 0.2s' }}
                                            >
                                                ● {student.is_active !== false ? 'Active' : 'Locked'}
                                            </button>
                                        </td>
                                        
                                        <td className="text-end pe-4">
                                            <div className="d-flex justify-content-end gap-2">
                                                <button 
                                                    onClick={() => downloadDossier(student)}
                                                    className="btn btn-sm text-white fw-semibold px-3 border-0 rounded-pill shadow-sm"
                                                    style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', fontSize: '0.8rem' }}
                                                >
                                                    Dossier 📄
                                                </button>
                                                <button 
                                                    className="btn btn-sm btn-outline-danger rounded-pill fw-bold px-3"
                                                    style={{ fontSize: '0.8rem' }}
                                                    onClick={() => handleDeleteStudent(student.id)}
                                                >
                                                    Delete 🗑️
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="8" className="text-center py-5 text-muted">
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