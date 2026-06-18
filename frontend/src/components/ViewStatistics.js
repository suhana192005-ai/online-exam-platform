import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf'; 

const ViewStatistics = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    // 🛠️ EXTRACTION: Now including examTitle from state
    const stateData = location.state || {};
    const score = stateData.score || 0;
    const total = stateData.total || 0;
    const results = stateData.results || [];
    const examTitle = stateData.examTitle || "General Assessment"; // 🛠️ Subject Name

    const percentage = total > 0 ? ((score / total) * 100).toFixed(1) : 0;
    const isPassed = percentage >= 40; 
    const username = localStorage.getItem('user') || 'Student';

    // 🛠️ DARK PREMIUM CERTIFICATE LOGIC (With Subject Name)
    const downloadCertificate = () => {
        try {
            const doc = new jsPDF({
                orientation: 'landscape',
                unit: 'px',
                format: [800, 560]
            });

            // --- 1. Background ---
            doc.setFillColor(15, 23, 42); 
            doc.rect(0, 0, 800, 560, 'F');
            
            // --- 2. Elegant Double Border ---
            doc.setDrawColor(212, 175, 55); 
            doc.setLineWidth(8);
            doc.rect(20, 20, 760, 520);
            
            doc.setDrawColor(255, 255, 255); 
            doc.setLineWidth(1);
            doc.rect(32, 32, 736, 496);

            doc.setFillColor(212, 175, 55);
            doc.rect(20, 20, 20, 20, 'F');
            doc.rect(760, 20, 20, 20, 'F');
            doc.rect(20, 520, 20, 20, 'F');
            doc.rect(760, 520, 20, 20, 'F');

            // --- 3. Header ---
            doc.setFont("times", "bold");
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(42);
            doc.text("CERTIFICATE OF EXCELLENCE", 400, 120, { align: "center" });

            // --- 4. Subtext ---
            doc.setFont("times", "italic");
            doc.setTextColor(200, 200, 200);
            doc.setFontSize(20);
            doc.text("This certificate is proudly presented to", 400, 180, { align: "center" });

            // --- 5. Student Name ---
            doc.setFont("times", "bolditalic");
            doc.setTextColor(212, 175, 55);
            doc.setFontSize(48);
            doc.text(String(username).toUpperCase(), 400, 240, { align: "center" });
            
            doc.setDrawColor(100, 100, 100);
            doc.setLineWidth(1);
            doc.line(200, 255, 600, 255);

            // --- 6. Achievement Details (SUBJECT NAME INJECTED HERE) ---
            doc.setFont("times", "normal");
            doc.setTextColor(200, 200, 200);
            doc.setFontSize(18);
            doc.text("for successfully passing the examination requirements for", 400, 300, { align: "center" });
            
            doc.setFont("times", "bold");
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(28);
            // 🛠️ DYNAMIC SUBJECT NAME
            doc.text(String(examTitle).toUpperCase(), 400, 340, { align: "center" });

            // --- 7. Score Section ---
            doc.setFont("times", "normal");
            doc.setTextColor(200, 200, 200);
            doc.setFontSize(16);
            doc.text("WITH A FINAL SCORE OF", 400, 385, { align: "center" });

            doc.setFont("times", "bold");
            doc.setTextColor(212, 175, 55);
            doc.setFontSize(36);
            doc.text(`${percentage}%`, 400, 420, { align: "center" });

            // --- 8. Footer ---
            doc.setTextColor(255, 255, 255);
            doc.setFont("times", "bold");
            doc.setFontSize(14);
            doc.text(new Date().toLocaleDateString(), 200, 480, { align: "center" });
            doc.line(130, 485, 270, 485);
            doc.setFont("times", "normal");
            doc.text("Date of Issue", 200, 500, { align: "center" });

            doc.setFont("helvetica", "italic");
            doc.setTextColor(212, 175, 55);
            doc.setFontSize(18);
            doc.text("QuizHub Pro", 600, 478, { align: "center" });
            
            doc.setDrawColor(255, 255, 255);
            doc.line(530, 485, 670, 485);
            doc.setTextColor(255, 255, 255);
            doc.setFont("times", "normal");
            doc.setFontSize(14);
            doc.text("Authorized Signature", 600, 500, { align: "center" });

            doc.save(`${username}_${examTitle}_Certificate.pdf`);
            
        } catch (error) {
            console.error("Certificate generation failed:", error);
            alert("Sorry, there was a problem generating the certificate.");
        }
    };

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-md-8">
                    {/* --- SCORE SUMMARY CARD --- */}
                    <div className="card shadow-lg border-0 rounded-4 overflow-hidden mb-4 text-center">
                        <div className={`card-header py-4 ${isPassed ? 'bg-success' : 'bg-danger'} text-white`}>
                            <h2 className="fw-bold mb-0">{isPassed ? '🎉 Congratulations!' : '📚 Keep Practicing!'}</h2>
                        </div>
                        <div className="card-body p-5">
                            {/* 🛠️ NEW: SUBJECT NAME DISPLAYED IN THE UI */}
                            <div className="mb-4">
                                <span className="badge bg-light text-dark border px-3 py-2 rounded-pill text-uppercase fw-bold shadow-sm">
                                    Subject: {examTitle}
                                </span>
                            </div>

                            <div className="display-1 fw-bold text-dark mb-2">{score} / {total}</div>
                            <p className="fs-4 text-muted mb-4">Your Score: <strong>{percentage}%</strong></p>
                            
                            <div className="progress mb-4" style={{ height: '15px', borderRadius: '10px' }}>
                                <div 
                                    className={`progress-bar progress-bar-striped progress-bar-animated ${isPassed ? 'bg-success' : 'bg-danger'}`} 
                                    role="progressbar" 
                                    style={{ width: `${percentage}%` }}
                                ></div>
                            </div>

                            <div className="d-flex justify-content-center gap-3 flex-wrap">
                                <button className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm" onClick={() => navigate('/student-dashboard')}>
                                    Back to Dashboard
                                </button>
                                
                                {isPassed && (
                                    <button className="btn btn-success rounded-pill px-4 fw-bold shadow-sm" onClick={downloadCertificate}>
                                        Download Certificate 📜
                                    </button>
                                )}

                                <button 
                                    className="btn btn-warning text-dark rounded-pill px-4 fw-bold shadow-sm" 
                                    onClick={() => window.print()}
                                >
                                    Print Report 🖨️
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* --- DETAILED REVIEW SECTION --- */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h4 className="fw-bold text-dark mb-0">Question Review</h4>
                        <span className="text-muted small">Detailed feedback for {examTitle}</span>
                    </div>

                    {results && results.length > 0 ? (
                        results.map((res, index) => (
                            <div key={index} className={`card mb-3 border-0 shadow-sm rounded-4 border-start border-4 bg-white ${res.isCorrect ? 'border-success' : 'border-danger'}`}>
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <h6 className="fw-bold mb-0 text-dark">Question {index + 1}</h6>
                                        <span className={`badge rounded-pill ${res.isCorrect ? 'bg-success' : 'bg-danger'}`}>
                                            {res.isCorrect ? 'Correct' : 'Incorrect'}
                                        </span>
                                    </div>
                                    
                                    <p className="mb-3 text-dark fw-medium" style={{ fontSize: '1.05rem' }}>
                                        {res.questionText}
                                    </p>
                                    
                                    <div className="row small">
                                        <div className="col-6">
                                            <span className="d-block mb-1 text-secondary fw-bold">Your Answer:</span>
                                            <span className={res.isCorrect ? 'text-success fw-bold' : 'text-danger fw-bold'} style={{ fontSize: '1rem' }}>
                                                {res.userAnswer || 'No Answer'}
                                            </span>
                                        </div>
                                        <div className="col-6 text-end">
                                            <span className="d-block mb-1 text-secondary fw-bold">Correct Answer:</span>
                                            <span className="text-success fw-bold" style={{ fontSize: '1rem' }}>
                                                {res.correctAnswer}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center p-5 bg-white rounded-4 shadow-sm">
                            <p className="mb-0 text-muted">No detailed review data available.</p>
                        </div>
                    )}                  
                </div>
            </div>
        </div>
    );
};

export default ViewStatistics;