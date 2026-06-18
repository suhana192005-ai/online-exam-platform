import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import logo from '../assets/logo.png'; 

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', { username, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('role', res.data.role);
            localStorage.setItem('user', res.data.username);
            res.data.role === 'admin' ? navigate('/admin-dashboard') : navigate('/student-dashboard');
        } catch (err) {
            setError(err.response?.data?.error || "❌ Invalid credentials. Please try again.");
        } finally { setLoading(false); }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center" 
             style={{ 
                 background: '#25182E', // Dark Navy background remains
                 fontFamily: "'Inter', sans-serif",
                 padding: '20px'
             }}>
            
            <style>{`
                .main-container {
                    background: #ffffff;
                    border-radius: 30px;
                    overflow: hidden;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
                    display: flex;
                    max-width: 900px;
                    width: 100%;
                    min-height: 550px;
                }

                .visual-side {
                    background: linear-gradient(135deg, #4A7DF0 0%, #9055FF 100%);
                    width: 45%;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    padding: 40px;
                    color: #ffffff;
                    text-align: center;
                }

                .form-side {
                    width: 55%;
                    padding: 50px;
                    background: #fff;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }

                .brand-wrapper {
                    display: flex;
                    align-items: center;
                    margin-bottom: 25px;
                }

                .brand-text {
                    font-size: 2.2rem;
                    font-weight: 800;
                    letter-spacing: -1.5px;
                    margin: 0;
                    line-height: 1;
                    /* 🛠️ UPDATED: Changed from Purple to Golden */
                    color: #FFBA00 !important; 
                }

                .form-control {
                    background-color: #f0f2f5 !important;
                    border: 2px solid transparent !important;
                    padding: 14px 20px;
                    border-radius: 12px !important;
                    font-size: 1rem;
                    /* 🛠️ FIXED: Forces the typing text to be dark charcoal */
                    color: #212529 !important; 
                    transition: all 0.3s ease;
                }

                /* 🛠️ FIXED: Ensures Chrome/browser auto-fill text also stays dark */
                .form-control:-webkit-autofill {
                    -webkit-text-fill-color: #212529 !important;
                }

                .form-control:focus {
                    border-color: #9055FF !important; 
                    background-color: #fff !important;
                    box-shadow: 0 0 0 0.25rem rgba(144, 85, 255, 0.15) !important;
                }

                .btn-login {
                    background: linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%) !important;
                    color: #ffffff !important;
                    border: none !important;
                    padding: 16px;
                    border-radius: 50px !important; 
                    font-weight: 700;
                    font-size: 1.1rem;
                    margin-top: 15px;
                    transition: all 0.3s ease;
                }

                .btn-login:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(144, 85, 255, 0.4);
                }

                @media (max-width: 768px) {
                    .visual-side { display: none; }
                    .form-side { width: 100%; padding: 30px; }
                }
            `}</style>

            <div className="main-container">
                <div className="visual-side">
                    <div className="mb-4">
                        <span style={{ fontSize: '5rem' }}>🚀</span>
                    </div>
                    <h2 className="fw-bold mb-3" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>Welcome Back!</h2>
                    <p className="fw-medium" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>Ready to continue your learning journey and conquer your next exam?</p>
                </div>

                <div className="form-side">
                    <div className="mb-4">
                        <div className="brand-wrapper">
                            <img src={logo} alt="Logo" style={{ height: '45px', marginRight: '12px' }} />
                            <h1 className="brand-text">QuizHub</h1>
                        </div>
                        <h4 className="fw-bold text-dark mb-1">Sign In</h4>
                        <p className="text-muted small">Please enter your credentials to access your portal</p>
                    </div>

                    {error && (
                        <div className="alert alert-danger py-2 border-0 small text-center mb-4" 
                             style={{ borderRadius: '10px', backgroundColor: '#fff1f1', color: '#CA1F3D' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin}>
                        <div className="mb-3">
                            <label className="small fw-bold mb-2" style={{ color: '#25182E' }}>Username</label>
                            <input 
                                type="text" 
                                className="form-control" 
                                placeholder="Enter username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)} 
                                required 
                            />
                        </div>

                        <div className="mb-4">
                            <label className="small fw-bold mb-2" style={{ color: '#25182E' }}>Password</label>
                            <input 
                                type="password" 
                                className="form-control" 
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)} 
                                required 
                            />
                        </div>

                        <button type="submit" className="btn btn-login w-100" disabled={loading}>
                            {loading ? "Verifying..." : "Sign In"}
                        </button>

                        <div className="mt-4 text-center">
                            <p className="text-muted small">
                                Don't have an account? 
                                <Link to="/register" className="fw-bold ms-1 text-decoration-none" style={{ color: '#9055FF' }}>
                                    Register here
                                </Link>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;