import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const ResultDetail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    // Data passed from the submission or a separate fetch
    const { results, score, total } = location.state || { results: [], score: 0, total: 0 };

    // Calculate percentage to display a dynamic badge
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const isPassed = percentage >= 40; // Assuming 40% is the passing mark

    return (
        <div className="container py-5" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
            
            <div className="row justify-content-center">
                <div className="col-lg-9 col-xl-8">
                    
                    <div className="card shadow-lg border-0 rounded-4 overflow-hidden mb-5 bg-white">
                        
                        {/* 🛠️ UPGRADED: Premium Gradient Header with Metric Breakdown */}
                        <div className="card-header p-5 text-center border-0" style={{ background: 'linear-gradient(135deg, #4A7DF0 0%, #9055FF 100%)', color: '#ffffff' }}>
                            <h2 className="fw-bolder mb-1">Detailed Exam Review</h2>
                            <p className="opacity-75 mb-4 small text-uppercase" style={{ letterSpacing: '1px' }}>Performance Analytics</p>
                            
                            <div className="d-flex justify-content-center align-items-center gap-4 mt-2">
                                <div className="text-center px-3">
                                    <h1 className="display-4 fw-bolder mb-0">{score}<span className="fs-3 opacity-75">/{total}</span></h1>
                                    <span className="text-uppercase small opacity-75 fw-bold" style={{ letterSpacing: '1px' }}>Final Score</span>
                                </div>
                                <div className="border-start border-white opacity-25" style={{ height: '60px', width: '2px' }}></div>
                                <div className="text-center px-3">
                                    <h1 className="display-4 fw-bolder mb-0">{percentage}%</h1>
                                    <span className="text-uppercase small opacity-75 fw-bold" style={{ letterSpacing: '1px' }}>Accuracy</span>
                                </div>
                            </div>

                            <div className="mt-4 pt-2">
                                <span className={`badge rounded-pill px-4 py-2 fs-6 text-uppercase shadow-sm ${isPassed ? 'bg-success text-white' : 'bg-danger text-white'}`} 
                                      style={{ border: '2px solid rgba(255,255,255,0.2)', fontWeight: '800' }}>
                                    {isPassed ? '🎉 PASSED / CLEARED' : '⚠️ NEEDS IMPROVEMENT'}
                                </span>
                            </div>
                        </div>

                        <div className="card-body p-4 p-md-5">
                            <h5 className="fw-bold text-dark mb-4 border-bottom pb-3" style={{ color: '#25182E' }}>Question Breakdown</h5>

                            {results.map((item, index) => (
                                /* 🛠️ UPGRADED: Question Cards with Accent Borders */
                                <div key={index} className="card mb-4 border-0 shadow-sm" 
                                     style={{ 
                                         borderRadius: '16px',
                                         backgroundColor: item.isCorrect ? '#f8fdf9' : '#fff5f6', 
                                         borderLeft: `6px solid ${item.isCorrect ? '#2ecc71' : '#ff4757'}` 
                                     }}>
                                    
                                    <div className="card-body p-4">
                                        <div className="d-flex justify-content-between align-items-start mb-3 gap-3">
                                            <h5 className="fw-bold text-dark mb-0" style={{ lineHeight: '1.5' }}>
                                                <span className="text-muted me-2">Q{index + 1}.</span> 
                                                {item.questionText}
                                            </h5>
                                            <span className={`badge rounded-pill px-3 py-2 ${item.isCorrect ? 'bg-success' : 'bg-danger'}`} style={{ fontSize: '0.8rem' }}>
                                                {item.isCorrect ? 'Correct ✓' : 'Incorrect ✗'}
                                            </span>
                                        </div>
                                        
                                        <div className="ps-3 ms-2 border-start border-3" style={{ borderColor: item.isCorrect ? '#2ecc71' : '#ff4757' }}>
                                            <p className="mb-1 text-dark">
                                                <strong className="opacity-75">Your Answer:</strong> 
                                                <span className={`ms-2 fw-semibold ${item.isCorrect ? 'text-success' : 'text-danger'}`}>
                                                    {item.userAnswer || "No Answer Submitted"}
                                                </span>
                                            </p>
                                            
                                            {!item.isCorrect && (
                                                <p className="mb-0 mt-2 text-success bg-success bg-opacity-10 d-inline-block px-3 py-1 rounded-3">
                                                    <strong>Correct Answer:</strong> <span className="ms-1 fw-bold">{item.correctAnswer}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            
                            <div className="text-center mt-5">
                                <button 
                                    className="btn btn-lg px-5 rounded-pill fw-bold text-white shadow-sm" 
                                    style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', border: 'none' }} 
                                    onClick={() => navigate('/student-dashboard')}
                                >
                                    🏠 Return to Dashboard
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResultDetail;