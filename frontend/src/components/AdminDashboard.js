import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

// --- LOGO IMPORT ---
import logo from '../assets/logo.png'; 

// --- CHART.JS IMPORTS ---
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const AdminDashboard = () => {
    // --- STATE MANAGEMENT ---
    const [exams, setExams] = useState([]);
    const [stats, setStats] = useState({ students: 0, exams: 0, questions: 0 });
    const [analytics, setAnalytics] = useState({ global_average: 0, pass_ratio: 0, popular_exam: 'N/A' });
    const [loading, setLoading] = useState(true);
    
    //  Registration Toggle State
    const [regOpen, setRegOpen] = useState(true);
    
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const adminName = localStorage.getItem('user');

    // --- DATA FETCHING ---
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetch basic counts
                const examRes = await axios.get('http://localhost:5000/api/admin/exams', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const studentRes = await axios.get('http://localhost:5000/api/admin/total-students', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                // Fetch deep analytics
                const analyticsRes = await axios.get('http://localhost:5000/api/admin/analytics', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                //  Fetch Registration Status
                const regRes = await axios.get('http://localhost:5000/api/admin/registration-status');

                setExams(examRes.data);
                const totalQuestions = examRes.data.reduce((acc, curr) => acc + (curr.question_count || 0), 0);
                
                setStats({
                    students: studentRes.data.total_students || 0,
                    exams: examRes.data.length,
                    questions: totalQuestions
                });

                setAnalytics(analyticsRes.data);
                setRegOpen(regRes.data.is_open);

            } catch (err) {
                console.error("Dashboard Fetch Error:", err);
                if (err.response?.status === 401) navigate('/'); 
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [token, navigate]);

    // --- CHART CONFIGURATION ---
    const pieData = {
        labels: ['Pass', 'Fail'],
        datasets: [
            {
                data: [analytics.pass_ratio, 100 - analytics.pass_ratio],
                backgroundColor: ['#1cc88a', '#e74a3b'],
                hoverBackgroundColor: ['#17a673', '#be2617'],
                borderWidth: 1,
            },
        ],
    };

    // --- ACTIONS ---
    const handleToggleRegistration = async () => {
        try {
            const res = await axios.post('http://localhost:5000/api/admin/toggle-registration', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            // 🛠️ ADDED DEBUG LOG: Check your F12 Console when you click the toggle!
            console.log("Server responded with Registration Status:", res.data);
            
            setRegOpen(res.data.is_open);
            alert(`✅ Registrations are now ${res.data.is_open ? 'OPEN' : 'CLOSED'}`);
        } catch (err) {
            console.error("Toggle Error:", err);
            alert("❌ Failed to toggle registration.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("❗ Are you sure? This will delete the exam and all student results associated with it.")) {
            try {
                await axios.delete(`http://localhost:5000/api/admin/exam/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const updatedExams = exams.filter(exam => exam.id !== id);
                setExams(updatedExams);
                setStats(prev => ({ ...prev, exams: updatedExams.length }));
            } catch (err) {
                alert("❌ Failed to delete exam.");
            }
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100 bg-dark text-white">
            <div className="spinner-grow text-primary me-2"></div> <strong>Loading Admin Panel...</strong>
        </div>
    );

    return (
        <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f7f5f8' }}>
            
            {/* SIDEBAR */}
            <div className="text-white p-3 shadow-lg d-flex flex-column" 
                 style={{ width: '260px', position: 'fixed', height: '100vh', zIndex: 1000, backgroundColor: '#25182E' }}>
                
                {/* --- LOGO SECTION --- */}
                <div className="mb-4 pt-3 px-2">
                    <div className="d-flex align-items-center">
                        <img src={logo} alt="Logo" style={{ height: '35px', marginRight: '10px' }} />
                        <h4 className="fw-bold mb-0" style={{ letterSpacing: '-1px' }}>
                            <span style={{ color: '#FFBA00' }}>QuizHub</span> 
                            <span className="text-white"> Admin Portal</span>
                        </h4>
                    </div>
                    <hr className="border-secondary opacity-25 mt-3" />
                </div>

                <ul className="nav nav-pills flex-column mb-auto">
                    <li className="nav-item mb-2">
                        <Link to="/admin-dashboard" className="nav-link text-white active rounded-3 shadow-sm">🏠 Dashboard</Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/admin/create-exam" className="nav-link text-white rounded-3">➕ Create Exam</Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/admin/students" className="nav-link text-white rounded-3">👥 Student List</Link>
                    </li>
                </ul>
                <div className="mt-auto pb-4 text-center">
                    <hr className="border-secondary opacity-25" />
                    <button className="btn btn-outline-danger w-100 rounded-pill fw-bold" onClick={handleLogout}>Logout 🚪</button>
                </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="flex-grow-1" style={{ marginLeft: '260px', padding: '30px' }}>
                
                {/* HEADER WITH REGISTRATION TOGGLE */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="fw-bold text-dark">Dashboard Overview</h3>
                    
                    <div className="d-flex align-items-center">
                        {/* REGISTRATION TOGGLE PILL */}
                        <div className="bg-white px-3 py-2 rounded-pill shadow-sm border border-secondary d-flex align-items-center me-3">
                            <span className={`me-2 fw-bold small ${regOpen ? 'text-success' : 'text-danger'}`}>
                                Registrations: {regOpen ? 'ON' : 'OFF'}
                            </span>
                            <div className="form-check form-switch mb-0">
                                <input 
                                    className="form-check-input" 
                                    type="checkbox" 
                                    role="switch"
                                    checked={regOpen} 
                                    onChange={handleToggleRegistration}
                                    style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                                />
                            </div>
                        </div>

                        {/* ADMIN BADGE */}
                        <div className="bg-white px-4 py-2 rounded-pill shadow-sm border border-secondary d-flex align-items-center">
                            <div className="bg-success rounded-circle me-2" style={{ width: '10px', height: '10px' }}></div>
                            <span className="text-dark small fw-bold">Admin: <span className="text-primary">{adminName || 'Admin'}</span></span>
                        </div>
                    </div>
                </div>

                {/* ROW 1: PRIMARY COUNTS */}
                <div className="row g-4 mb-4">
                    {[
                        { label: "Total Students", value: stats.students, color: "linear-gradient(45deg, #4e73df, #224abe)", icon: "👥" },
                        { label: "Active Exams", value: stats.exams, color: "linear-gradient(45deg, #1cc88a, #13855c)", icon: "📝" },
                        { label: "Total Questions", value: stats.questions, color: "linear-gradient(45deg, #36b9cc, #258391)", icon: "❓" }
                    ].map((item, i) => (
                        <div key={i} className="col-md-4">
                            <div className="card text-white border-0 rounded-4 shadow-sm" style={{ background: item.color }}>
                                <div className="card-body d-flex align-items-center p-4">
                                    <div className="display-6 me-3">{item.icon}</div>
                                    <div>
                                        <h6 className="mb-0 opacity-75 small text-uppercase fw-bold">{item.label}</h6>
                                        <h2 className="fw-bold mb-0">{item.value}</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ROW 2: ADVANCED ANALYTICS */}
                <h5 className="fw-bold text-dark mb-3 mt-5">Platform Performance Analytics</h5>
                <div className="row g-4 mb-5">
                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100 text-dark">
                            <h6 className="text-muted small fw-bold text-uppercase">Global Avg Score</h6>
                            <h2 className="fw-bold text-primary mb-2">{analytics.global_average}%</h2>
                            <div className="progress" style={{ height: '8px' }}>
                                <div className="progress-bar bg-primary" style={{ width: `${analytics.global_average}%` }}></div>
                            </div>
                            <p className="small text-muted mt-3">Average success rate across all examinations.</p>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100 text-center text-dark">
                            <h6 className="text-muted small fw-bold text-uppercase mb-3">Pass vs Fail Ratio</h6>
                            <div style={{ height: '160px', position: 'relative', margin: '0 auto' }}>
                                <Pie data={pieData} options={{ maintainAspectRatio: false }} />
                            </div>
                            
                            <div className="d-flex justify-content-center align-items-center gap-4 mt-3">
                                <p className="small fw-bold mb-0 text-success">{analytics.pass_ratio}% Pass Rate</p>
                                <p className="small fw-bold mb-0 text-danger">{(100 - analytics.pass_ratio).toFixed(1)}% Fail Rate</p>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100 text-dark">
                            <h6 className="text-muted small fw-bold text-uppercase">Trending Exam</h6>
                            <h2 className="fw-bold text-info text-truncate">{analytics.popular_exam}</h2>
                            <p className="small text-muted mt-2">The most attempted examination by students.</p>
                        </div>
                    </div>
                </div>

                {/* TABLE */}
                <div className="card shadow-sm border-0 rounded-4 overflow-hidden bg-white mb-5">
                    <div className="card-header bg-white p-4 border-bottom d-flex justify-content-between align-items-center">
                        <h5 className="fw-bold mb-0 text-dark">Recent Exams Management</h5>
                        <button className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm" onClick={() => navigate('/admin/create-exam')}>+ Create New</button>
                    </div>
                    <div className="table-responsive text-dark">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="ps-4 py-3">Exam Title</th>
                                    <th>Duration</th>
                                    <th>Attempts</th>
                                    <th>Questions</th>
                                    <th className="text-end pe-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {exams.length > 0 ? exams.map((exam) => (
                                    <tr key={exam.id}>
                                        <td className="ps-4 fw-bold text-dark">{exam.title}</td>
                                        <td className="text-muted">{exam.duration} mins</td>
                                        <td>
                                            <span className="badge bg-secondary rounded-pill px-2">
                                                {exam.attempts_allowed || 1}
                                            </span>
                                        </td>
                                        <td><span className="badge bg-light text-primary border px-3">{exam.question_count || 0} Qs</span></td>
                                        <td className="text-end pe-4">
                                            <button className="btn btn-sm btn-outline-primary me-2 rounded-pill px-3" onClick={() => navigate(`/admin/exam/${exam.id}/stats`)}>📊 Stats</button>
                                            
                                            <button className="btn btn-sm btn-outline-warning me-2 rounded-pill px-3" onClick={() => navigate(`/admin/edit-exam/${exam.id}`)} style={{ fontWeight: '600' }}>✏️ Edit</button>
                                            
                                            <button className="btn btn-sm btn-danger rounded-pill px-3" onClick={() => handleDelete(exam.id)}>🗑️ Delete</button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="5" className="text-center py-5 text-muted">No Exams Found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;