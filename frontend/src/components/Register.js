import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
// --- LOGO IMPORT ---
import logo from '../assets/logo.png'; 

function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState(''); 
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [isRegAllowed, setIsRegAllowed] = useState(true);
    const [checkingStatus, setCheckingStatus] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/admin/registration-status');
                setIsRegAllowed(res.data.is_open);
            } catch (err) {
                console.error("Could not fetch registration status:", err);
                setIsRegAllowed(true); 
            } finally {
                setCheckingStatus(false);
            }
        };
        checkStatus();
    }, []);

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        
        if (!isRegAllowed) {
            setError("❌ Registrations are currently closed.");
            return;
        }

        // 🛠️ ADDED: Strict Password Validation Policy
        // Regex: Starts with Uppercase (^[A-Z]), contains at least one digit (?=.*\d), and one special character
        const passwordRegex = /^[A-Z](?=.*\d)(?=.*[!@#$%^&*()_+{}[\]:;<>,.?~\\/-]).*$/;
        
        if (!passwordRegex.test(password)) {
            setError("❌ Password must start with an uppercase letter, and include at least one number and special character.");
            return; // Stops the registration process
        }

        setIsSubmitting(true);
        try {
            await axios.post('http://localhost:5000/api/auth/register', { 
                username, email, password, role: 'student' 
            });
            alert("✅ Registration Successful! Please Login.");
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.error || "❌ Registration Failed.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (checkingStatus) {
        return (
            <div className="d-flex justify-content-center align-items-center min-vh-100" style={{ backgroundColor: '#25182E' }}>
                <div className="spinner-border" role="status" style={{ color: '#9055FF' }}></div>
            </div>
        );
    }

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center" 
             style={{ 
                 background: '#25182E', 
                 fontFamily: "'Inter', sans-serif", 
                 padding: '20px' 
             }}>
            
            <style>{`
                .main-container {
                    background: #ffffff;
                    border-radius: 30px;
                    overflow: hidden;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                    display: flex;
                    max-width: 950px;
                    width: 100%;
                    min-height: 600px;
                }

                .visual-side {
                    /* 🛠️ UPDATED: Uses the Blue-to-Purple Gradient */
                    background: linear-gradient(135deg, #4A7DF0 0%, #9055FF 100%);
                    width: 40%;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    padding: 40px;
                    color: #ffffff;
                    text-align: center;
                }

                .form-side {
                    width: 60%;
                    padding: 50px;
                    background: #fff;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }

                .brand-wrapper {
                    display: flex;
                    align-items: center;
                    margin-bottom: 20px;
                }

                .brand-text {
                    font-size: 2.2rem;
                    font-weight: 800;
                    /* 🛠️ UPDATED: Matches the purple from gradient */
                    color: #FFBA00 !important; 
                    letter-spacing: -1.5px;
                    margin: 0;
                    line-height: 1;
                }

                .form-control {
                    background-color: #f0f2f5 !important;
                    border: 2px solid transparent !important;
                    padding: 12px 20px;
                    border-radius: 12px !important;
                    transition: all 0.3s ease;
                    /* 🛠️ FIXED: Added explicit dark color so typed text is visible */
                    color: #25182E !important; 
                }

                .form-control:focus {
                    /* 🛠️ UPDATED: Input focus uses Purple */
                    border-color: #9055FF !important;
                    background-color: #fff !important;
                    box-shadow: 0 0 0 0.25rem rgba(144, 85, 255, 0.15) !important;
                    color: #25182E !important; /* Ensure text stays visible on focus */
                }

                .btn-register {
                    /* 🛠️ UPDATED: Exact button gradient from Login page */
                    background: linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%) !important;
                    color: #ffffff !important;
                    border: none !important;
                    padding: 16px;
                    border-radius: 50px !important; /* Pill shape */
                    font-weight: 700;
                    font-size: 1.1rem;
                    margin-top: 10px;
                    transition: all 0.3s ease;
                }

                .btn-register:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(144, 85, 255, 0.4);
                }

                @media (max-width: 768px) {
                    .visual-side { display: none; }
                    .form-side { width: 100%; padding: 30px; }
                }
            `}</style>

            <div className="main-container">
                {/* Left Side: Decorative */}
                <div className="visual-side">
                    <div className="mb-4">
                        <span style={{ fontSize: '5rem' }}>✨</span>
                    </div>
                    <h2 className="fw-bold mb-3" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>Join QuizHub</h2>
                    <p className="fw-medium" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>Create your account to unlock personalized tests and track your academic growth.</p>
                </div>

                {/* Right Side: Form */}
                <div className="form-side">
                    <div className="mb-4">
                        <div className="brand-wrapper">
                            <img src={logo} alt="Logo" style={{ height: '40px', marginRight: '12px' }} />
                            <h1 className="brand-text">QuizHub</h1>
                        </div>
                        <h4 className="fw-bold text-dark mb-1">Create Account</h4>
                        <p className="text-muted small">Start your learning journey today</p>
                    </div>

                    {error && (
                        <div className="alert alert-danger py-2 border-0 small text-center mb-4" 
                             style={{ borderRadius: '10px', backgroundColor: '#fff1f1', color: '#c0392b' }}>
                            {error}
                        </div>
                    )}

                    {isRegAllowed ? (
                        <form onSubmit={handleRegister}>
                            <div className="mb-3">
                                {/* 🛠️ UPDATED: Label color changed to Dark Navy (#25182E) */}
                                <label className="small fw-bold mb-2" style={{ color: '#25182E' }}>Username</label>
                                <input 
                                    type="text"
                                    className="form-control" 
                                    placeholder="Choose a username (letters only)" 
                                    value={username} 
                                    onChange={(e) => {
                                        // 🛠️ NEW: Regex to allow only alphabetic characters
                                        const val = e.target.value;
                                        if (/^[A-Za-z]*$/.test(val)) {
                                            setUsername(val);
                                        }
                                    }} 
                                    required 
                                />
                            </div>

                            <div className="mb-3">
                                <label className="small fw-bold mb-2" style={{ color: '#25182E' }}>Email Address</label>
                                <input 
                                    type="email" 
                                    className="form-control" 
                                    placeholder="name@example.com" 
                                    value={email} 
                                    onChange={e => setEmail(e.target.value)} 
                                    required 
                                />
                            </div>

                            <div className="mb-4">
                                <label className="small fw-bold mb-2" style={{ color: '#25182E' }}>Password</label>
                                <input 
                                    type="password" 
                                    className="form-control" 
                                    placeholder="Min. 6 characters" 
                                    value={password} 
                                    onChange={e => setPassword(e.target.value)} 
                                    required 
                                    minLength="6"
                                />
                            </div>

                            <button type="submit" className="btn btn-register w-100" disabled={isSubmitting}>
                                {isSubmitting ? "Creating Account..." : "Join Now 🚀"}
                            </button>
                        </form>
                    ) : (
                        <div className="text-center py-4">
                            <h5 className="text-danger fw-bold">Registrations Paused</h5>
                            <Link to="/login" className="btn btn-outline-dark rounded-pill mt-3 px-4 btn-sm">Go to Login</Link>
                        </div>
                    )}

                    <div className="mt-4 text-center">
                        <p className="text-muted small">
                            Already a member? 
                            {/* 🛠️ UPDATED: Link color uses Purple */}
                            <Link to="/login" className="fw-bold ms-1 text-decoration-none" style={{ color: '#9055FF' }}>
                                Login here
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;