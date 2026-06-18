import React from 'react';
import { Link } from 'react-router-dom';
// --- LOGO IMPORT ---
import logo from '../assets/logo.png'; 

const Home = () => {
    return (
        // 🛠️ UPDATED: Main background uses Dark Navy to match Login/Register
        <div className="min-vh-100" style={{ fontFamily: "'Inter', sans-serif", backgroundColor: '#25182E' }}>
            
            {/* --- CUSTOM CSS & NEW PALETTE --- */}
            <style>{`
                :root {
                    --theme-main: #4A7DF0;       /* Bright Blue */
                    --theme-secondary: #9055FF;  /* Vibrant Purple */
                    --hero-bg-start: #25182E;    /* Dark Navy */
                    --hero-bg-end: #1a1021;      /* Deeper Navy for gradient */
                }

                .text-primary { color: var(--theme-secondary) !important; }
                
                /* 🛠️ UPDATED: Primary buttons use the Blue-to-Purple Gradient */
                .btn-primary { 
                    background: linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%) !important; 
                    border: none !important; 
                    color: #ffffff !important; 
                    font-weight: 700;
                    border-radius: 50px !important; /* Pill shape */
                    transition: all 0.3s ease;
                }
                .btn-primary:hover { 
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(144, 85, 255, 0.4);
                }
                
                .btn-outline-primary {
                    color: #ffffff !important;
                    border: 2px solid #9055FF !important;
                    background-color: transparent !important;
                    font-weight: 700;
                    border-radius: 50px !important; /* Pill shape */
                    transition: all 0.3s ease;
                }
                .btn-outline-primary:hover {
                    background: linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%) !important;
                    border-color: transparent !important;
                    color: #ffffff !important;
                    box-shadow: 0 8px 20px rgba(144, 85, 255, 0.4);
                }

                .hero-gradient {
                    background: linear-gradient(135deg, var(--hero-bg-start) 0%, var(--hero-bg-end) 100%);
                }
                
                .text-gradient {
                    /* 🛠️ UPDATED: Text gradient matches the Blue-to-Purple theme */
                    background: linear-gradient(90deg, #4A7DF0, #9055FF);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                
                .floating-element {
                    animation: float 4s ease-in-out infinite;
                }
                
                @keyframes float {
                    0% { transform: translateY(0px); }
                    50% { transform: translateY(-15px); }
                    100% { transform: translateY(0px); }
                }
                
                .hover-card {
                    transition: all 0.3s ease;
                }
                .hover-card:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.6) !important;
                    border-color: var(--theme-secondary) !important; 
                }
                
                /* Dark Mode Glass Effect */
                .glass-pill {
                    background: rgba(37, 24, 46, 0.7);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(144, 85, 255, 0.2); /* Purple tinted border */
                    color: white;
                }
            `}</style>

            {/* --- DARK NAVBAR --- */}
            <nav className="navbar navbar-expand-lg py-3 sticky-top shadow-sm" style={{ backgroundColor: 'rgba(37, 24, 46, 0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(144, 85, 255, 0.15)' }}>
                <div className="container">
                    <Link className="navbar-brand fw-bolder fs-3 text-white d-flex align-items-center" to="/">
                        <img src={logo} alt="Logo" style={{ height: '40px', marginRight: '12px' }} />
                        {/* 🛠️ UPDATED: Changed to #FFBA00 solid color */}
                        <span style={{ color: '#ffae00' }}>QuizHub</span>&nbsp;
                    </Link>
                    <div className="d-flex gap-3 align-items-center">
                        <Link to="/login" className="text-decoration-none fw-bold text-light opacity-75 hover-white transition-all">Sign In</Link>
                        <Link to="/register" className="btn btn-primary px-4 fw-bold shadow-sm transition-all">Get Started</Link>
                    </div>
                </div>
            </nav>

            {/* --- HERO SECTION --- */}
            <header className="hero-gradient pt-5 pb-5 position-relative overflow-hidden" style={{ minHeight: '85vh', display: 'flex', alignItems: 'center' }}>
                <div className="container position-relative z-index-1">
                    <div className="row align-items-center">
                        
                        {/* Text Content */}
                        <div className="col-lg-6 text-center text-lg-start mb-5 mb-lg-0">
                            <div className="d-inline-flex align-items-center glass-pill rounded-pill px-3 py-2 mb-4 shadow-sm">
                                {/* 🛠️ UPDATED: Badge uses the Blue-to-Purple gradient */}
                                <span className="badge text-white fw-bolder rounded-pill me-2" style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)' }}>New</span>
                                <span className="small fw-bold">Version 2.0 is now live!</span>
                            </div>
                            <h1 className="display-3 fw-bolder mb-4 text-white lh-sm">
                                Master Your Studies With <br/>
                                <span className="text-gradient">Intelligent Testing.</span>
                            </h1>
                            <p className="lead fw-normal text-light opacity-75 mb-5 pe-lg-5">
                                A next-generation examination platform featuring automated grading, real-time analytics, and seamless result tracking. Designed for modern learning.
                            </p>
                            <div className="d-flex flex-column flex-sm-row justify-content-center justify-content-lg-start gap-3">
                                <Link to="/register" className="btn btn-primary btn-lg px-5 shadow">
                                    Join as Student 
                                </Link>
                                <Link to="/login" className="btn btn-outline-primary btn-lg px-5">
                                    Login Access
                                </Link>
                            </div>
                        </div>

                        {/* Floating Hero Graphic */}
                        <div className="col-lg-6 text-center position-relative">
                            {/* 🛠️ UPDATED: Circle uses Gradient with Navy border */}
                            <div className="floating-element d-flex justify-content-center align-items-center rounded-circle shadow-lg mx-auto" 
                                 style={{ width: '350px', height: '350px', background: 'linear-gradient(135deg, #4A7DF0 0%, #9055FF 100%)', border: '15px solid rgba(255, 255, 255, 0.1)' }}>
                                <span style={{ fontSize: '8rem' }}>📝</span>
                            </div>
                            
                            {/* Decorative Floating Badges */}
                            <div className="position-absolute glass-pill shadow-lg p-3 rounded-4 floating-element" 
                                 style={{ top: '10%', right: '10%', animationDelay: '1s' }}>
                                <span className="fs-4">💯</span> <strong className="ms-2">Instant Results</strong>
                            </div>
                            <div className="position-absolute glass-pill shadow-lg p-3 rounded-4 floating-element" 
                                 style={{ bottom: '10%', left: '5%', animationDelay: '2s' }}>
                                <span className="fs-4">🔐</span> <strong className="ms-2">Secure Exams</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* --- FEATURES GRID --- */}
            {/* 🛠️ UPDATED: Background uses slightly darker Navy */}
            <section className="py-5" style={{ backgroundColor: '#1d1224' }}>
                <div className="container py-5">
                    <div className="text-center mb-5">
                        <span className="fw-bold text-uppercase tracking-wider" style={{ color: '#4A7DF0' }}>Core Features</span>
                        <h2 className="fw-bolder display-6 mt-2 text-white">Built for Excellence</h2>
                        <p className="text-light opacity-75 lead mx-auto" style={{ maxWidth: '600px' }}>
                            Everything you need to conduct, take, and analyze examinations in one beautiful platform.
                        </p>
                    </div>

                    <div className="row g-5">
                        {/* 🛠️ UPDATED: Feature icons match the new Blue/Purple palette */}
                        {[
                            { title: "Smart Grading", desc: "Automated evaluation for multiple-choice and short-answer questions.", icon: "⚡", color: "rgba(74, 125, 240, 0.15)", iconColor: "#4A7DF0" },
                            { title: "Live Analytics", desc: "Interactive dashboards showing global averages and performance ratios.", icon: "📊", color: "rgba(144, 85, 255, 0.15)", iconColor: "#9055FF" },
                            { title: "Role-Based Access", desc: "Dedicated and secure portals for both Administrators and Students.", icon: "🔐", color: "rgba(255, 255, 255, 0.1)", iconColor: "#ffffff" },
                            { title: "Global Leaderboard", desc: "Encourage competition with real-time ranking of top performers.", icon: "🏆", color: "rgba(74, 125, 240, 0.15)", iconColor: "#4A7DF0" }
                        ].map((feature, i) => (
                            <div key={i} className="col-md-6 col-lg-3">
                                {/* 🛠️ UPDATED: Cards use Dark Navy with subtle Purple border */}
                                <div className="card h-100 shadow-sm rounded-4 p-4 text-center hover-card" 
                                     style={{ backgroundColor: '#25182E', border: '1px solid rgba(144, 85, 255, 0.2)' }}>
                                    <div className="rounded-circle d-flex justify-content-center align-items-center mx-auto mb-4" 
                                         style={{ width: '70px', height: '70px', backgroundColor: feature.color, fontSize: '1.8rem', color: feature.iconColor }}>
                                        {feature.icon}
                                    </div>
                                    <h5 className="fw-bold text-white">{feature.title}</h5>
                                    <p className="text-light opacity-75 small mb-0">{feature.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- CTA BANNER --- */}
            {/* 🛠️ UPDATED: Banner uses the beautiful Blue-to-Purple Gradient */}
            <section className="py-5 position-relative overflow-hidden" style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)' }}>
                <div className="container py-4 text-center text-white position-relative z-index-1">
                    <h2 className="fw-bold display-6 mb-3 text-white">Ready to transform online testing?</h2>
                    <p className="lead mb-4 fw-bold text-white opacity-90">Create an account today and experience the easiest way to manage examinations.</p>
                    <Link to="/register" className="btn btn-lg rounded-pill px-5 fw-bold shadow-sm" style={{ backgroundColor: '#25182E', color: '#ffffff' }}>
                        Create Your Free Account
                    </Link>
                </div>
            </section>

            {/* --- FOOTER --- */}
            {/* 🛠️ UPDATED: Darkest Navy for the footer */}
            <footer className="py-4" style={{ backgroundColor: '#0d0812', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="container text-center">
                    <p className="mb-0 text-light opacity-50 small">
                        &copy; 2026 QuizHub . Developed with React & Flask.
                    </p>
                </div>
            </footer>
        </div>
    );
};
export default Home;