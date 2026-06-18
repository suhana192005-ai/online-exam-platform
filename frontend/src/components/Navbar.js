import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

function Navbar() {
    const navigate = useNavigate();
    const location = useLocation(); // Hook to check current page
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    // --- 🛠️ HIDE NAVBAR ON THESE PAGES ---
    const hiddenPaths = ['/my-results', '/exam-interface']; 
    
    if (!token || hiddenPaths.some(path => location.pathname.includes(path))) {
        return null;
    }

    return (
        /* 🛠️ UPDATED: Background set to Deep Purple (#210440) */
        <nav className="navbar navbar-expand-lg navbar-dark px-4 shadow-sm mb-4" 
             style={{ backgroundColor: '#210440', borderBottom: '2px solid #E5958E' }}>
            
            <Link className="navbar-brand fw-bold d-flex align-items-center" 
                  to={role === 'admin' ? '/admin-dashboard' : '/student-dashboard'}>
                {/* 🛠️ UPDATED: Icon set to Vibrant Gold (#FFBA00) */}
                <span className="me-2" style={{ color: '#FFBA00', fontSize: '1.4rem' }}>🎓</span> 
                <span style={{ letterSpacing: '-1px' }}>QuizHub</span>
            </Link>
            
            <div className="ms-auto d-flex align-items-center">
                {role === 'student' && (
                    <>
                        <Link className="nav-link text-white fw-bold me-3" to="/student-dashboard">Dashboard</Link>
                        <Link className="nav-link text-white fw-bold me-3" to="/my-results">My Results</Link>
                    </>
                )}
                
                {role === 'admin' && (
                    <span className="me-3 small text-uppercase fw-bold" style={{ color: '#E5958E' }}>
                        Admin Panel
                    </span>
                )}

                {/* 🛠️ UPDATED: Profile button set to Vibrant Gold (#FFBA00) with Purple text */}
                <Link 
                    className="btn btn-sm fw-bold me-2 px-3 rounded-pill" 
                    style={{ backgroundColor: '#FFBA00', color: '#210440', border: 'none' }} 
                    to="/profile"
                >
                    Profile
                </Link>
                
                {/* 🛠️ UPDATED: Logout button with Rose border */}
                <button 
                    onClick={handleLogout} 
                    className="btn btn-outline-sm fw-bold px-3 rounded-pill"
                    style={{ color: '#E5958E', borderColor: '#E5958E' }}
                >
                    Logout
                </button>
            </div>
        </nav>
    );
}

export default Navbar;