import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

// --- LOGO IMPORT ---
import logo from '../assets/logo.png'; 

// IMPORT LEADERBOARD
import Leaderboard from './Leaderboard';

const StudentDashboard = () => {
    const [exams, setExams] = useState([]);
    const [filteredExams, setFilteredExams] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [stats, setStats] = useState({ attempts: 0, avgScore: 0, rank: 'N/A' });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // 🛠️ NEW: Payment Modal UI State
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedExam, setSelectedExam] = useState(null);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [paymentPhone, setPaymentPhone] = useState('');

    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('user') || 'Student';

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const examRes = await axios.get('http://localhost:5000/api/student/exams', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                // Ensure exams array handles price and unlocked status
                setExams(examRes.data);
                setFilteredExams(examRes.data);

                const statsRes = await axios.get('http://localhost:5000/api/student/my-stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStats(statsRes.data);

            } catch (err) {
                console.error("Fetch Error:", err);
                setError('Could not load dashboard data. Check if Backend is running.');
                if (err.response?.status === 401) navigate('/');
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [token, navigate]);

    useEffect(() => {
        const filtered = exams.filter(exam => 
            exam.title.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredExams(filtered);
    }, [searchTerm, exams]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    // 🛠️ NEW: Trigger the payment window modal view
    const openPaymentGateway = (exam) => {
        setSelectedExam(exam);
        setShowPaymentModal(true);
    };

    // 🛠️ NEW: Complete the Simulated Transaction
    const handleConfirmPayment = async (e) => {
        e.preventDefault();
        setIsProcessingPayment(true);

        // Simulate 1.5 seconds network validation latency (Looks like a real bank connection)
        setTimeout(async () => {
            try {
                await axios.post(`http://localhost:5000/api/student/unlock-exam/${selectedExam.id}`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                alert(`✅ Payment of ₹${selectedExam.price} Successful! Exam "${selectedExam.title}" is now permanently unlocked.`);
                
                // Update internal states to turn button blue immediately
                setExams(exams.map(ex => ex.id === selectedExam.id ? { ...ex, is_unlocked: true } : ex));
                setFilteredExams(filteredExams.map(ex => ex.id === selectedExam.id ? { ...ex, is_unlocked: true } : ex));
                
                // Close Modal
                setShowPaymentModal(false);
                setSelectedExam(null);
                setPaymentPhone('');
            } catch (err) {
                console.error("Payment Error:", err);
                alert("❌ Payment Gateway timed out. Please try again.");
            } finally {
                setIsProcessingPayment(false);
            }
        }, 1500);
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100 bg-dark text-white">
            <div className="spinner-border text-primary me-2"></div> <strong>Loading Your Dashboard...</strong>
        </div>
    );

    return (
        <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
            
            <style>{`
                .form-control:focus {
                    box-shadow: 0 0 10px rgba(13, 110, 253, 0.25) !important;
                    border-color: #0d6efd !important;
                }
                .custom-search-input::placeholder {
                    color: #adbecd !important;
                    font-weight: normal;
                }
                .premium-border {
                    border: 2px solid #FFBA00 !important;
                    box-shadow: 0 5px 15px rgba(255, 186, 0, 0.15) !important;
                }
                .payment-overlay {
                    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                    background: rgba(0,0,0,0.6); z-index: 2000;
                    display: flex; align-items: center; justify-content: center;
                }
            `}</style>

            {/* SIDEBAR */}
            <div className="text-white p-3 shadow-lg d-flex flex-column" 
                style={{ width: '260px', position: 'fixed', height: '100vh', zIndex: 1000, backgroundColor: '#25182E' }}>
                
                <div className="mb-4 pt-3 px-2">
                    <div className="d-flex align-items-center">
                        <img src={logo} alt="Logo" style={{ height: '35px', marginRight: '10px' }} />
                        <h4 className="fw-bold mb-0" style={{ letterSpacing: '-1px' }}>
                            <span style={{ color: '#FFBA00' }}>QuizHub</span> 
                        </h4>
                    </div>
                    <hr className="border-secondary opacity-25 mt-3" />
                </div>

                <ul className="nav nav-pills flex-column mb-auto text-dark">
                    <li className="nav-item mb-2">
                        <Link to="/student-dashboard" className="nav-link text-white active rounded-3 shadow-sm">
                            🏠 Dashboard
                        </Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/my-results" className="nav-link text-white rounded-3">
                            📊 My Results
                        </Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/profile" className="nav-link text-white rounded-3">
                            👤 My Profile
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

            {/* MAIN CONTENT AREA */}
            <div className="flex-grow-1" style={{ marginLeft: '260px', padding: '30px' }}>
                
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h2 className="fw-bold text-dark mb-0">Welcome, {username}!</h2>
                        <p className="text-muted">Ready to test your knowledge today?</p>
                    </div>
                    
                    <div className="bg-white px-4 py-2 rounded-pill shadow-sm border border-secondary">
                        <span className="text-dark small fw-bold">Student: <span className="text-primary">{username}</span></span>
                    </div>
                </div>

                {error && <div className="alert alert-danger shadow-sm rounded-4">{error}</div>}

                {/* Institutional Fee Status Banner - COMPACT LAYOUT */}
                <div className="card border-0 shadow-sm p-3 mb-4 rounded-4 bg-white">
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                        <div className="d-flex align-items-center gap-3">
                            <div className="d-flex align-items-center justify-content-center bg-light rounded-circle" 
                                 style={{ width: '48px', height: '48px', fontSize: '1.4rem' }}>
                                🏛️
                            </div>
                            <div>
                                <h6 className="fw-bold mb-0" style={{ color: '#25182E', fontSize: '1.05rem' }}>
                                    Institutional Standing: Academic Ledger Cleared
                                </h6>
                                <p className="mb-0 text-muted small mt-1">
                                    Your base accounts are fully clear. Access free tests instantly or use the secure gateway for premium certifications.
                                </p>
                            </div>
                        </div>
                        
                        <div>
                            <span className="badge rounded-pill px-4 py-2 text-uppercase" 
                                  style={{ 
                                      backgroundColor: '#e8f8f0', 
                                      color: '#2ecc71', 
                                      fontWeight: '800', 
                                      fontSize: '0.8rem',
                                      border: '1px solid rgba(46, 204, 113, 0.2)' 
                                  }}>
                                ● Paid / Cleared
                            </span>
                        </div>
                    </div>
                </div>

                {/* QUICK STATS & LEADERBOARD */}
                <div className="row g-4 mb-5">
                    {[
                        { label: "EXAMS COMPLETED", value: stats.attempts, color: "linear-gradient(45deg, #4e73df, #224abe)", icon: "🏆" },
                        { label: "AVG. SCORE", value: `${stats.avgScore}%`, color: "linear-gradient(45deg, #1cc88a, #13855c)", icon: "📈" },
                        { label: "GLOBAL RANK", value: `#${stats.rank}`, color: "linear-gradient(45deg, #36b9cc, #258391)", icon: "🥇" }
                    ].map((item, i) => (
                        <div key={i} className="col-md-4">
                            <div className="card text-white border-0 rounded-4 shadow-sm h-100" style={{ background: item.color }}>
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

                <div className="row justify-content-center mb-5">
                    <div className="col-xl-6 col-lg-8 col-md-10">
                        <Leaderboard />
                    </div>
                </div>

                {/* AVAILABLE EXAMINATIONS LIST */}
                <div className="mb-5 pb-4">
                    <div className="d-flex justify-content-between align-items-center mb-4 mt-2">
                        <h4 className="fw-bold text-dark mb-0">Available Examinations</h4>
                        
                        <div className="input-group shadow-sm" style={{ maxWidth: '350px' }}>
                            <span className="input-group-text bg-primary text-white border-primary rounded-start-pill px-3">🔍</span>
                            <input 
                                type="text" 
                                className="form-control border-primary rounded-end-pill px-3 fw-bold custom-search-input" 
                                style={{ borderWidth: '2px', backgroundColor: '#ffffff', color: '#333' }}
                                placeholder="Search by exam title..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="row g-4 text-dark">
                        {filteredExams.length > 0 ? (
                            filteredExams.map((exam) => {
                                const attemptsAllowed = exam.attempts_allowed || 1;
                                const userAttempts = exam.user_attempts || 0;
                                const isLocked = userAttempts >= attemptsAllowed;
                                
                                const price = exam.price || 0;
                                const isPremium = price > 0;
                                const needsPayment = isPremium && !exam.is_unlocked;

                                return (
                                    <div key={exam.id || exam._id || Math.random()} className="col-md-6 col-lg-4">
                                        <div className={`card h-100 border-0 shadow-sm rounded-4 overflow-hidden bg-white ${isPremium ? 'premium-border' : ''}`}>
                                            <div className="card-body p-4 d-flex flex-column">
                                                
                                                <div className="d-flex justify-content-between align-items-start mb-3">
                                                    <h5 className="card-title fw-bold text-dark mb-0">
                                                        {isPremium && <span title="Premium Exam">⭐ </span>}
                                                        {exam.title}
                                                    </h5>
                                                    <span className="badge bg-light text-primary border">{exam.question_count || 0} Qs</span>
                                                </div>
                                                
                                                <p className="card-text text-muted small mb-3">
                                                    Duration: <strong>{exam.duration} Minutes</strong>
                                                </p>

                                                {/* Premium Price Tag Display */}
                                                <div className="mb-4">
                                                    <span className={`badge px-3 py-2 fw-bold ${isPremium ? 'bg-warning text-dark' : 'bg-success bg-opacity-10 text-success'}`} style={{ borderRadius: '8px' }}>
                                                        {isPremium ? (
                                                            needsPayment ? (
                                                                <span>Advanced Exam: <b style={{ color: '#000000', fontWeight: '900' }}>₹{price}</b></span>
                                                            ) : 'Purchased ✅'
                                                        ) : 'Free Tier'}
                                                    </span>
                                                </div>

                                                <div className="mt-auto">
                                                    {needsPayment ? (
                                                        <button 
                                                            className="btn w-100 rounded-pill fw-bold shadow-sm text-uppercase"
                                                            style={{ backgroundColor: '#FFBA00', color: '#25182E', border: 'none', fontSize: '0.85rem' }}
                                                            onClick={() => openPaymentGateway(exam)}
                                                        >
                                                            Unlock via Pay 💳
                                                        </button>
                                                    ) : (
                                                        <button 
                                                            className={`btn w-100 rounded-pill fw-bold shadow-sm ${
                                                                isLocked ? 'btn-secondary opacity-75' : 'btn-primary'
                                                            }`}
                                                            disabled={isLocked}
                                                            onClick={() => {
                                                                const correctId = exam.id || exam.exam_id || exam._id;
                                                                navigate(`/exam/${correctId}`);
                                                            }}
                                                        >
                                                            {isLocked ? 'Completed ✅' : 'Start Exam 🚀'}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="col-12 text-center p-5 bg-white rounded-4 shadow-sm">
                                <p className="text-muted mb-0">No exams match your search criteria.</p>
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* MOCK PAYMENT GATEWAY OVERLAY MODAL */}
            {showPaymentModal && selectedExam && (
                <div className="payment-overlay">
                    <div className="card border-0 p-4 shadow-lg text-dark" style={{ width: '400px', borderRadius: '20px', backgroundColor: '#ffffff' }}>
                        <div className="text-center mb-3">
                            <div className="badge bg-primary bg-opacity-10 text-primary p-3 rounded-circle mb-2" style={{ fontSize: '1.5rem' }}>🔒</div>
                            <h5 className="fw-bold text-dark mb-0">QuizHub Secure Pay</h5>
                            <p className="text-muted small">Relational Transaction Interface</p>
                        </div>
                        
                        <div className="bg-light p-3 rounded-3 mb-4 border">
                            <div className="small text-muted text-uppercase fw-bold mb-1">Item Purchase</div>
                            <div className="fw-bold text-dark mb-2">{selectedExam.title}</div>
                            <div className="d-flex justify-content-between align-items-center border-top pt-2 mt-2">
                                <span className="fw-bold small text-muted">Amount Due:</span>
                                <span className="h4 fw-bold text-success mb-0">₹{selectedExam.price || 10}.00</span>
                            </div>
                        </div>

                        <form onSubmit={handleConfirmPayment}>
                            <div className="mb-4">
                                <label className="small fw-bold text-secondary mb-2">UPI Phone Number / Details</label>
                                {/* 🛠️ UPDATED: Strict 10-digit numeric constraint & dark high-contrast style */}
                                <input 
                                    type="text" 
                                    inputMode="numeric"
                                    className="form-control rounded-3 py-2 px-3 fw-bold shadow-none" 
                                    style={{ 
                                        backgroundColor: '#1a1220', 
                                        color: '#ffffff', 
                                        border: '1px solid rgba(255, 186, 0, 0.5)',
                                        caretColor: '#FFBA00',
                                        letterSpacing: '2px' // Spaced out for readability
                                    }}
                                    placeholder="10-digit mobile no."
                                    value={paymentPhone}
                                    onChange={(e) => {
                                        // Force numbers only, strictly limit to 10 digits
                                        const numericVal = e.target.value.replace(/\D/g, '').slice(0, 10);
                                        setPaymentPhone(numericVal);
                                    }}
                                    pattern="\d{10}"
                                    title="Please enter exactly 10 digits."
                                    required 
                                    disabled={isProcessingPayment}
                                />
                            </div>

                            <div className="d-flex gap-2">
                                <button 
                                    type="button" 
                                    className="btn btn-outline-secondary w-50 rounded-pill fw-bold small"
                                    onClick={() => { setShowPaymentModal(false); setSelectedExam(null); }}
                                    disabled={isProcessingPayment}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="btn btn-success w-50 rounded-pill fw-bold small d-flex align-items-center justify-content-center"
                                    disabled={isProcessingPayment}
                                >
                                    {isProcessingPayment ? (
                                        <>
                                            <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                                            Paying...
                                        </>
                                    ) : (
                                        `Pay ₹${selectedExam.price || 10} 💸`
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

export default StudentDashboard;