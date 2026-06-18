import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

// 🛠️ Utility function to shuffle an array (Fisher-Yates)
const shuffleArray = (array) => {
    if (!array) return [];
    let shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

const ExamInterface = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    
    // 🚀 BULLETPROOF RECOVERY LOGIC: Helper function to safely read memory
    const getSavedProgress = () => {
        try {
            const saved = localStorage.getItem(`exam_progress_${examId}`);
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            return null;
        }
    };

    // --- STATE (WITH LAZY INITIALIZATION) ---
    // React will read from local storage the exact millisecond the page loads
    const [questions, setQuestions] = useState(() => {
        const saved = getSavedProgress();
        return saved?.questions || [];
    });
    const [examTitle, setExamTitle] = useState(() => {
        const saved = getSavedProgress();
        return saved?.examTitle || 'Assessment';
    });
    const [currentIdx, setCurrentIdx] = useState(() => {
        const saved = getSavedProgress();
        return saved?.currentIdx || 0;
    });
    const [selectedAnswers, setSelectedAnswers] = useState(() => {
        const saved = getSavedProgress();
        return saved?.selectedAnswers || {};
    });
    const [timeLeft, setTimeLeft] = useState(() => {
        const saved = getSavedProgress();
        return saved?.timeLeft || null; 
    });
    
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // --- REFS ---
    const shortAnswerInputRef = useRef(null);
    const hasSubmitted = useRef(false); 

    // --- 🚀 AUTO-SAVE BACKGROUND ENGINE ---
    useEffect(() => {
        if (questions.length > 0 && !isSubmitting && timeLeft !== null) {
            localStorage.setItem(`exam_progress_${examId}`, JSON.stringify({
                questions,        // Saves shuffled order
                examTitle,        // Saves title
                currentIdx,       // Saves exact page/question you are on
                selectedAnswers,  // Saves checked boxes
                timeLeft          // Saves exact countdown timer
            }));
        }
    }, [questions, examTitle, currentIdx, selectedAnswers, timeLeft, isSubmitting, examId]);

    // --- FETCH EXAM DATA ---
    useEffect(() => {
        const fetchExamData = async () => {
            try {
                // 🛠️ GATEKEEPER: If we have saved progress, DO NOT fetch or reset!
                const saved = getSavedProgress();
                if (saved && saved.questions && saved.questions.length > 0) {
                    console.log("Resuming exam from saved progress...");
                    setLoading(false);
                    return; 
                }

                const token = localStorage.getItem('token');
                const response = await axios.get(`http://localhost:5000/api/student/exam/${examId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                if (response.data && response.data.questions) {
                    const randomizedQuestions = shuffleArray(response.data.questions);
                    setQuestions(randomizedQuestions);
                    setExamTitle(response.data.title || 'Assessment');
                    setTimeLeft((response.data.duration || 60) * 60); 
                }
                setLoading(false);
            } catch (error) {
                console.error("Fetch Error:", error);
                alert("Failed to load exam. Returning to dashboard.");
                navigate('/student-dashboard');
            }
        };
        fetchExamData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [examId, navigate]); 

    // --- SUBMIT EXAM LOGIC ---
    const submitExam = useCallback(async () => {
        if (hasSubmitted.current || isSubmitting || questions.length === 0) return;
        
        hasSubmitted.current = true; 
        setIsSubmitting(true);
        
        // 🚀 CLEANUP: Delete the local storage save file so they can't resume after submitting
        localStorage.removeItem(`exam_progress_${examId}`);

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`http://localhost:5000/api/student/exam/${examId}/submit`, {
                answers: selectedAnswers 
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // 🚀 SKIP INTERMEDIATE PAGE: Go straight to Statistics/Review
            navigate('/view-statistics', { 
                replace: true,
                state: { 
                    score: res.data.score, 
                    total: res.data.total, 
                    results: res.data.results, 
                    examTitle 
                } 
            });

        } catch (error) {
            console.error("Submission Error:", error);
            alert("❌ Failed to submit exam. Please try again.");
            hasSubmitted.current = false; 
            setIsSubmitting(false);
        }
    }, [examId, selectedAnswers, isSubmitting, questions.length, examTitle, navigate]);

    // --- TIMER LOGIC ---
    useEffect(() => {
        if (loading || isSubmitting || timeLeft === null) return; 

        if (timeLeft <= 0) {
            submitExam();
            return;
        }
        
        const timer = setInterval(() => {
            setTimeLeft(prev => (prev <= 1 ? 0 : prev - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, loading, isSubmitting, submitExam]);

    // --- HELPERS ---
    const handleOptionSelect = (questionId, option) => {
        setSelectedAnswers(prev => ({ ...prev, [questionId]: option }));
        if (currentIdx < questions.length - 1) {
            setTimeout(() => {
                setCurrentIdx(prev => prev + 1);
            }, 400);
        }
    };

    const formatTime = (seconds) => {
        if (seconds === null) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    useEffect(() => {
        if (questions[currentIdx]?.type === 'short_answer' && shortAnswerInputRef.current) {
            shortAnswerInputRef.current.focus();
        }
    }, [currentIdx, questions]);

    // --- LOADING RENDER ---
    if (loading) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
            <div className="spinner-border text-primary" role="status"></div>
            <span className="ms-3 fw-bold text-dark">Preparing exam environment...</span>
        </div>
    );

    // --- EXAM INTERFACE RENDER ---
    const currentQuestion = questions[currentIdx] || {};
    const progressPercentage = Math.round(((currentIdx + 1) / questions.length) * 100);

    return (
        <div className="container-fluid py-4 bg-light min-vh-100">
            <div className="row g-4 justify-content-center">
                
                {/* SIDEBAR */}
                <div className="col-lg-3 d-none d-lg-block">
                    <div className="card border-0 shadow-sm rounded-4 sticky-top" style={{ top: '20px' }}>
                        <div className="card-body text-center p-4">
                            <h6 className="fw-bold mb-3 text-dark text-uppercase small">Exam Progress</h6>
                            <div className="progress mb-4" style={{ height: '8px', borderRadius: '10px' }}>
                                <div className="progress-bar bg-primary" style={{ width: `${(Object.keys(selectedAnswers).length / questions.length) * 100}%` }}></div>
                            </div>
                            <div className="d-flex flex-wrap gap-2 justify-content-center mb-4">
                                {questions.map((q, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setCurrentIdx(index)}
                                        className={`btn rounded-circle d-flex align-items-center justify-content-center shadow-sm ${
                                            currentIdx === index ? 'btn-primary text-white' : 
                                            selectedAnswers[q.id] ? 'bg-primary bg-opacity-10 text-primary border-0' : 'btn-light border'
                                        }`}
                                        style={{ width: '40px', height: '40px', fontWeight: '600' }}
                                    >
                                        {index + 1}
                                    </button>
                                ))}
                            </div>
                            <hr className="opacity-25" />
                            <small className="text-muted d-block mb-1 text-uppercase small fw-bold">Time Remaining</small>
                            <h2 className={`fw-bold mb-0 ${timeLeft < 60 ? 'text-danger animate-pulse' : 'text-dark'}`}>
                                {formatTime(timeLeft)}
                            </h2>
                        </div>
                    </div>
                </div>

                {/* MAIN QUESTION AREA */}
                <div className="col-lg-8">
                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                        <div className="bg-white px-5 pt-4 pb-3 border-bottom">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="fw-bold text-muted text-uppercase small">Question {currentIdx + 1} of {questions.length}</span>
                                <span className="badge bg-light text-primary border px-3 py-2 rounded-pill text-uppercase">
                                    {currentQuestion?.type?.replace('_', ' ')}
                                </span>
                            </div>
                            <div className="progress" style={{ height: '4px' }}>
                                <div className="progress-bar bg-primary" style={{ width: `${progressPercentage}%` }}></div>
                            </div>
                        </div>
                        
                        <div className="card-body p-5">
                            <h3 className="fw-bold text-dark mb-4 lh-base">{currentQuestion?.text}</h3>
                            
                            {(currentQuestion?.type === 'mcq' || currentQuestion?.type === 'true_false') && (
                                <div className="d-flex flex-column gap-3">
                                    {['A', 'B', 'C', 'D'].map((option) => {
                                        if (currentQuestion?.type === 'true_false' && (option === 'C' || option === 'D')) return null;
                                        const isSelected = selectedAnswers[currentQuestion?.id] === option;
                                        const optionText = currentQuestion[`option_${option.toLowerCase()}`];

                                        return (
                                            <div 
                                                key={option} 
                                                className={`p-3 border rounded-3 d-flex align-items-center transition-all ${isSelected ? 'border-primary bg-primary bg-opacity-10' : 'border-secondary-subtle bg-white'}`}
                                                onClick={() => handleOptionSelect(currentQuestion?.id, option)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <div className={`me-3 rounded-circle border d-flex align-items-center justify-content-center ${isSelected ? 'border-primary bg-primary' : 'border-secondary'}`} style={{ width: '24px', height: '24px' }}>
                                                    {isSelected && <div className="bg-white rounded-circle" style={{ width: '100%', height: '100%', border: '4px solid #0d6efd' }}></div>}
                                                </div>
                                                <span className="fs-5 text-dark"><span className="me-2 text-muted fw-bold">{option}.</span> {optionText}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {currentQuestion?.type === 'short_answer' && (
                                <div className="mt-3">
                                    <input 
                                        type="text" 
                                        ref={shortAnswerInputRef}
                                        className="form-control form-control-lg border-2 rounded-3 p-3 shadow-none" 
                                        style={{ backgroundColor: '#f8f9fa' }}
                                        placeholder="Type your answer here..."
                                        value={selectedAnswers[currentQuestion?.id] || ''}
                                        onChange={(e) => setSelectedAnswers({ ...selectedAnswers, [currentQuestion.id]: e.target.value })}
                                        onKeyDown={(e) => e.key === 'Enter' && currentIdx < questions.length - 1 && setCurrentIdx(prev => prev + 1)}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="card-footer bg-white px-5 py-4 d-flex justify-content-between border-top">
                            <button className="btn btn-outline-secondary btn-lg px-4 rounded-pill fw-bold" onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))} disabled={currentIdx === 0}>← Previous</button>
                            {currentIdx === questions.length - 1 ? (
                                <button className="btn btn-success btn-lg px-5 rounded-pill shadow-sm fw-bold" onClick={submitExam} disabled={isSubmitting}>
                                    {isSubmitting ? 'Grading...' : 'Submit Exam 🏁'}
                                </button>
                            ) : (
                                <button className="btn btn-primary btn-lg px-5 rounded-pill shadow-sm fw-bold" onClick={() => setCurrentIdx(prev => prev + 1)}>Next →</button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExamInterface;