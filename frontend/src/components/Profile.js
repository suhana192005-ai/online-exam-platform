import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

// 🚀 LOGO IMPORT
import logo from '../assets/logo.png'; 

const Profile = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('user') || 'Student';
    
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [message, setMessage] = useState({ text: '', type: '' });
    
    // 🚀 NEW: State for dynamic Joining Date and Time
    const [joinDate, setJoinDate] = useState('');
    const [joinTime, setJoinTime] = useState('');

    // Calculate and format the current date/time on load
    useEffect(() => {
        let storedTime = localStorage.getItem('sessionJoinTime');
        if (!storedTime) {
            storedTime = new Date().toISOString();
            localStorage.setItem('sessionJoinTime', storedTime);
        }
        
        const dateObj = new Date(storedTime);
        setJoinDate(dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
        setJoinTime(dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }));
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ text: "❌ New passwords do not match!", type: 'danger' });
            
            // Auto-hide error after 2 seconds
            setTimeout(() => {
                setMessage({ text: '', type: '' });
            }, 2000);
            return;
        }

        try {
            await axios.post('http://localhost:5000/api/student/update-password', {
                current_password: passwordData.currentPassword,
                new_password: passwordData.newPassword
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            // Show Success Message
            setMessage({ text: "✅ Password updated successfully!", type: 'success' });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            
            // 🚀 Hide the success message after 2 seconds
            setTimeout(() => {
                setMessage({ text: '', type: '' });
            }, 2000);

        } catch (err) {
            setMessage({ text: "❌ Failed to update password. Check your current password.", type: 'danger' });
            
            // Auto-hide error after 2 seconds
            setTimeout(() => {
                setMessage({ text: '', type: '' });
            }, 2000);
        }
    };

    return (
        <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6', fontFamily: "'Inter', sans-serif" }}>
            
            {/* --- CUSTOM CSS --- */}
            <style>{`
                .cover-photo {
                    background: linear-gradient(135deg, #4A7DF0 0%, #9055FF 100%);
                    height: 120px;
                    border-radius: 1rem 1rem 0 0;
                    width: 100%;
                }
                .profile-avatar {
                    width: 100px;
                    height: 100px;
                    font-size: 2.5rem;
                    background: #ffffff;
                    color: #9055FF;
                    border: 4px solid #ffffff;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
                    margin-top: -50px;
                    position: relative;
                    z-index: 1;
                }
                .form-control-custom {
                    background-color: #f8f9fa;
                    border: 2px solid transparent;
                    padding: 12px 20px;
                    border-radius: 12px;
                    transition: all 0.3s ease;
                }
                .form-control-custom:focus {
                    border-color: #9055FF !important;
                    background-color: #fff !important;
                    box-shadow: 0 0 0 0.25rem rgba(144, 85, 255, 0.15) !important;
                    outline: none;
                }
                .info-box {
                    background-color: #f8f9fa;
                    border-radius: 12px;
                    padding: 15px;
                    margin-bottom: 15px;
                    border-left: 4px solid #9055FF;
                }
            `}</style>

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
                        <Link to="/my-results" className="nav-link text-white rounded-3 opacity-75">📊 My Results</Link>
                    </li>
                    <li className="nav-item mb-2">
                        <Link to="/profile" className="nav-link text-white active rounded-3 shadow-sm fw-bold" style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', border: 'none' }}>
                            👤 My Profile
                        </Link>
                    </li>
                </ul>
                <div className="mt-auto pb-4">
                    <hr className="border-secondary opacity-25" />
                    <button className="btn btn-outline-danger w-100 rounded-pill fw-bold" onClick={handleLogout}>Logout 🚪</button>
                </div>
            </div>

            {/* --- MAIN CONTENT --- */}
            <div className="flex-grow-1" style={{ marginLeft: '260px', padding: '40px' }}>
                <div className="d-flex justify-content-between align-items-end mb-4">
                    <div>
                        <h2 className="fw-bold text-dark mb-1">My Account Settings</h2>
                        <p className="text-muted mb-0">Manage your profile details and security preferences.</p>
                    </div>
                </div>

                <div className="row g-4">
                    {/* LEFT: Profile Overview */}
                    <div className="col-lg-4">
                        <div className="card border-0 shadow-sm rounded-4 text-center bg-white h-100 p-0 overflow-hidden">
                            <div className="cover-photo"></div>
                            <div className="rounded-circle d-flex justify-content-center align-items-center mx-auto profile-avatar fw-bold">
                                {username.charAt(0).toUpperCase()}
                            </div>
                            <div className="card-body px-4 pb-4 pt-3">
                                <h4 className="fw-bold text-dark mb-1">{username}</h4>
                                <span className="badge rounded-pill mb-4" style={{ backgroundColor: '#4A7DF0', color: 'white', padding: '6px 15px' }}>
                                    Active Member
                                </span>
                                <div className="text-start mt-2">
                                    <div className="info-box">
                                        <p className="small text-muted mb-1 text-uppercase fw-bold" style={{ fontSize: '0.75rem' }}>Account Level</p>
                                        <p className="text-dark fw-bold mb-0">Pro Scholar</p> 
                                    </div>
                                    <div className="info-box" style={{ borderLeftColor: '#4A7DF0' }}>
                                        <p className="small text-muted mb-1 text-uppercase fw-bold" style={{ fontSize: '0.75rem' }}>Joining Time</p>
                                        <p className="text-dark fw-bold mb-0">{joinDate || 'Loading...'}</p>
                                        <p className="text-muted small fw-medium mb-0">{joinTime}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: Security/Password Form */}
                    <div className="col-lg-8">
                        <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white h-100">
                            <div className="d-flex align-items-center mb-4">
                                <div className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '45px', height: '45px', background: 'rgba(144, 85, 255, 0.1)' }}>
                                    <span style={{ fontSize: '1.2rem' }}>🛡️</span>
                                </div>
                                <div>
                                    <h4 className="fw-bold mb-0 text-dark">Security & Password</h4>
                                    <p className="text-muted small mb-0">Update your password to keep your account secure.</p>
                                </div>
                            </div>
                            <hr className="mb-4 opacity-10" />
                            
                            {message.text && (
                                <div className={`alert alert-${message.type} rounded-3 fw-medium d-flex align-items-center transition-fade`}>
                                    {message.text}
                                </div>
                            )}
                            
                            <form onSubmit={handlePasswordUpdate}>
                                <div className="row">
                                    <div className="col-12 mb-4">
                                        <label className="fw-bold text-dark mb-2 small">Current Password</label>
                                        <input 
                                            type="password" 
                                            className="form-control form-control-custom w-100 text-dark fw-bold" 
                                            placeholder="Enter your current password"
                                            required
                                            value={passwordData.currentPassword}
                                            onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                                        />
                                    </div>
                                    <div className="col-md-6 mb-4">
                                        {/* 🚀 Dark theme text label added here */}
                                        <label className="fw-bold text-dark mb-2 small">New Password</label>
                                        <input 
                                            type="password" 
                                            // 🚀 Added text-dark and fw-bold so the typed text is strongly dark
                                            className="form-control form-control-custom w-100 text-dark fw-bold" 
                                            placeholder="Enter new password"
                                            required
                                            value={passwordData.newPassword}
                                            onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                        />
                                    </div>
                                    <div className="col-md-6 mb-4">
                                        {/* 🚀 Dark theme text label added here */}
                                        <label className="fw-bold text-dark mb-2 small">Confirm New Password</label>
                                        <input 
                                            type="password" 
                                            // 🚀 Added text-dark and fw-bold so the typed text is strongly dark
                                            className="form-control form-control-custom w-100 text-dark fw-bold" 
                                            placeholder="Confirm new password"
                                            required
                                            value={passwordData.confirmPassword}
                                            onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div className="mt-2 text-end">
                                    <button type="submit" className="btn text-white rounded-pill px-5 py-2 fw-bold shadow-sm" style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', border: 'none' }}>
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;