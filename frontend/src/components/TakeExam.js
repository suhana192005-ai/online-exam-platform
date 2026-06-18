import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

// 🛠️ Utility function to shuffle an array (Fisher-Yates algorithm)
const shuffleArray = (array) => {
    if (!array) return [];
    let shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

const TakeExam = () => {
    const { id } = useParams(); // Gets the exam ID from the URL
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    // 🚀 RECOVERY LOGIC: Check if there is saved progress in LocalStorage
    const savedProgress = JSON.parse(localStorage.getItem(`exam_progress_${id}`)) || null;

    // --- STATE ---
    // 🛠️ FIX: Strictly seed states from savedProgress if it exists
    const [exam, setExam] = useState(savedProgress ? savedProgress.exam : null);
    const [answers, setAnswers] = useState(savedProgress ? savedProgress.answers : {}); 
    const [timeLeft, setTimeLeft] = useState(savedProgress ? savedProgress.timeLeft : null); 
    const [hasStarted, setHasStarted] = useState(savedProgress ? savedProgress.hasStarted : false); 
    
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState(null); 
    const [error, setError] = useState('');

    // --- 🛑 HIGH PRIORITY STYLES ---
    const forceInputStyle = {
        color: '#ffffff',
        backgroundColor: '#2b2d42',
        border: '1px solid #4a4e69',
    };

    // --- 🚀 AUTO-SAVE TO LOCALSTORAGE ---
    useEffect(() => {
        // 🛠️ FIX: Added `exam` to the saved state so question order doesn't reset on refresh
        if (hasStarted && !isSubmitting && !result && !error && exam) {
            localStorage.setItem(`exam_progress_${id}`, JSON.stringify({
                exam,
                answers,
                timeLeft,
                hasStarted
            }));
        }
    }, [answers, timeLeft, hasStarted, isSubmitting, result, error, id, exam]);

    // --- DATA FETCHING ---
    useEffect(() => {
        if (error) {
            setLoading(false);
            return;
        }

        const fetchExam = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/student/exam/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                const data = res.data;
                
                // 🛠️ FIX: Only set fresh data if there is NO saved progress
                if (!savedProgress) {
                    if (data && data.questions) {
                        const randomizedQuestions = shuffleArray(data.questions);
                        setExam({ ...data, questions: randomizedQuestions });
                    } else {
                        setExam(data);
                    }
                    setTimeLeft(data.duration * 60); // Set fresh timer
                } else {
                    // If progress exists, state was already seeded at the top. We just stop loading.
                    console.log("Resuming from saved progress...");
                }
            } catch (err) {
                console.error(err);
                setError(err.response?.data?.error || 'Failed to load exam. You may be out of attempts!');
            } finally {
                setLoading(false);
            }
        };
        
        fetchExam();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, token, error]); 

    // --- TIMER LOGIC ---
    useEffect(() => {
        if (!hasStarted || timeLeft === null || timeLeft <= 0 || result || isSubmitting || error) return;

        const timerId = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timerId);
                    handleSubmit(null, true); // Auto-submit when time hits 0
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerId);
    }, [timeLeft, result, isSubmitting, hasStarted, error]);

    // --- FORMAT TIME (MM:SS) ---
    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    // --- HANDLE ANSWER CHANGES ---
    const handleAnswerChange = (questionId, value) => {
        setAnswers({
            ...answers,
            [questionId]: value
        });
    };

    // --- SUBMIT EXAM ---
    const handleSubmit = async (e, isAutoSubmit = false) => {
        if (e) e.preventDefault();
        
        if (!isAutoSubmit && !window.confirm("Are you sure you are ready to submit your exam?")) {
            return;
        }

        setIsSubmitting(true);
        // 🚀 CLEANUP: Remove memory so they cannot resume after finishing
        localStorage.removeItem(`exam_progress_${id}`);

        try {
            const res = await axios.post(`http://localhost:5000/api/student/exam/${id}/submit`, 
                { answers },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            const data = res.data;
            setResult(data);
            window.scrollTo(0, 0); 
        } catch (err) {
            console.error(err);
            alert("❌ Failed to submit exam. Check your connection.");
            setIsSubmitting(false);
        }
    };

    // --- RENDER STATES ---
    if (loading) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100 bg-dark text-white">
            <div className="spinner-border text-primary me-2"></div> <strong>Loading Exam...</strong>
        </div>
    );

    if (error) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100 bg-dark text-white p-4">
            <div className="text-center card bg-white text-dark p-5 rounded-4 shadow-lg" style={{ maxWidth: '600px' }}>
                <div className="display-1 mb-3">🛑</div>
                <h3 className="text-danger fw-bold">{error}</h3>
                <p className="text-muted mt-3">If you believe this is an error, please contact your administrator.</p>
                <button className="btn btn-dark mt-4 rounded-pill px-4 fw-bold" onClick={() => navigate('/student-dashboard')}>
                    Return to Dashboard
                </button>
            </div>
        </div>
    );

    if (result) {
        const percentage = Math.round((result.score / result.total) * 100);
        const passed = percentage >= 40; 

        return (
            <div className="min-vh-100 bg-dark d-flex justify-content-center align-items-center py-5">
                <div className="card border-0 shadow-lg rounded-4 p-5 bg-white text-center" style={{ maxWidth: '600px', width: '100%' }}>
                    <div className="display-1 mb-3">{passed ? '🎉' : '💔'}</div>
                    <h2 className="fw-bold text-dark mb-2">Exam Submitted!</h2>
                    <h4 className={`fw-bold ${passed ? 'text-success' : 'text-danger'}`}>
                        {passed ? 'Congratulations, you passed!' : 'Keep studying, you will get it next time!'}
                    </h4>
                    
                    <div className="my-4 p-4 bg-light rounded-4 border">
                        <h1 className="fw-bold display-4 text-primary mb-0">{percentage}%</h1>
                        <p className="text-muted fw-bold mt-2 mb-0">
                            You scored {result.score} out of {result.total}
                        </p>
                    </div>

                    <button className="btn btn-primary btn-lg rounded-pill fw-bold w-100 shadow-sm" onClick={() => navigate('/student-dashboard')}>
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    // 🛠️ START EXAM OVERLAY
    if (!hasStarted && exam) {
        return (
            <div className="min-vh-100 bg-dark d-flex justify-content-center align-items-center p-4">
                <div className="card border-0 shadow-lg rounded-4 p-5 bg-white text-center" style={{ maxWidth: '500px', width: '100%' }}>
                    <h2 className="fw-bold mb-3">
                        {savedProgress ? 'Resume Exam?' : 'Ready to begin?'}
                    </h2>
                    <p className="text-muted mb-4">
                        {savedProgress ? 
                            "You have an active session for this exam. Click below to recover your previous answers and timer." : 
                            "Once you start, the timer will begin. Your progress will be auto-saved securely."}
                    </p>
                    <button 
                        className="btn btn-primary btn-lg rounded-pill fw-bold w-100 shadow-sm"
                        onClick={() => setHasStarted(true)} 
                    >
                        {savedProgress ? 'Resume Progress 🔄' : 'Start Exam 🚀'}
                    </button>
                </div>
            </div>
        );
    }

    // --- ACTIVE EXAM SCREEN ---
    return (
        <div className="min-vh-100 pb-5" style={{ backgroundColor: '#f4f7f6' }}>
            
            <div className="sticky-top bg-dark text-white shadow-sm py-3 px-4 mb-4 border-bottom border-secondary d-flex justify-content-between align-items-center">
                <h4 className="fw-bold mb-0 text-truncate me-3" style={{ maxWidth: '60%' }}>📝 {exam?.title}</h4>
                <div className={`badge rounded-pill fs-5 px-3 py-2 ${timeLeft < 60 ? 'bg-danger animate__animated animate__pulse animate__infinite' : 'bg-primary'}`}>
                    ⏱️ {formatTime(timeLeft)}
                </div>
            </div>

            <div className="container" style={{ maxWidth: '800px' }}>
                <form onSubmit={handleSubmit}>
                    {exam?.questions?.map((q, index) => (
                        <div key={q.id} className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
                            
                            <div className="d-flex align-items-center mb-3">
                                <span className="badge bg-secondary rounded-pill me-2 fs-6 px-3">Q {index + 1}</span>
                                <h5 className="fw-bold text-dark mb-0 lh-base">{q.text}</h5>
                            </div>

                            <hr className="text-muted opacity-25" />

                            <div className="mt-3">
                                
                                {q.type === 'mcq' && ['A', 'B', 'C', 'D'].map((opt) => (
                                    q[`option_${opt.toLowerCase()}`] && (
                                        <div key={opt} className="form-check custom-radio mb-3 p-3 rounded-3 border" 
                                             style={{ 
                                                 backgroundColor: answers[q.id] === opt ? '#e7f1ff' : '#f8f9fa',
                                                 borderColor: answers[q.id] === opt ? '#0d6efd' : '#dee2e6',
                                                 cursor: 'pointer', transition: 'all 0.2s'
                                             }}
                                             onClick={() => handleAnswerChange(q.id, opt)}
                                        >
                                            <input 
                                                className="form-check-input ms-1" 
                                                type="radio" 
                                                name={`question_${q.id}`} 
                                                id={`q${q.id}_${opt}`}
                                                value={opt}
                                                checked={answers[q.id] === opt}
                                                onChange={() => handleAnswerChange(q.id, opt)}
                                            />
                                            <label className="form-check-label ms-2 fw-bold text-dark d-block w-100" style={{ cursor: 'pointer' }}>
                                                <span className="text-primary me-2">{opt}.</span> {q[`option_${opt.toLowerCase()}`]}
                                            </label>
                                        </div>
                                    )
                                ))}

                                {q.type === 'true_false' && ['True', 'False'].map((opt) => (
                                    <div key={opt} className="form-check custom-radio mb-3 p-3 rounded-3 border"
                                         style={{ 
                                             backgroundColor: answers[q.id] === opt ? '#e7f1ff' : '#f8f9fa',
                                             borderColor: answers[q.id] === opt ? '#0d6efd' : '#dee2e6',
                                             cursor: 'pointer', transition: 'all 0.2s'
                                         }}
                                         onClick={() => handleAnswerChange(q.id, opt)}
                                    >
                                        <input 
                                            className="form-check-input ms-1" 
                                            type="radio" 
                                            name={`question_${q.id}`} 
                                            value={opt}
                                            checked={answers[q.id] === opt}
                                            onChange={() => handleAnswerChange(q.id, opt)}
                                        />
                                        <label className="form-check-label ms-2 fw-bold text-dark w-100" style={{ cursor: 'pointer' }}>
                                            {opt}
                                        </label>
                                    </div>
                                ))}

                                {q.type === 'short_answer' && (
                                    <div className="mt-2">
                                        <input 
                                            type="text" 
                                            className="form-control form-control-lg bg-dark text-white border-secondary" 
                                            placeholder="Type your answer here..."
                                            value={answers[q.id] || ''}
                                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                                            style={forceInputStyle}
                                        />
                                        <small className="text-muted mt-2 d-block">
                                            ⚠️ Spelling matters! Make sure you type the exact correct word(s).
                                        </small>
                                    </div>
                                )}

                            </div>
                        </div>
                    ))}

                    <div className="card border-0 shadow-sm rounded-4 p-4 mt-5 bg-dark text-white text-center">
                        <h5 className="fw-bold mb-3">Ready to finish?</h5>
                        <p className="text-muted small mb-4">Make sure you have answered all questions before submitting. You cannot change your answers after this.</p>
                        <button 
                            type="submit" 
                            className="btn btn-success btn-lg rounded-pill fw-bold px-5 shadow"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Submitting Exam...' : 'Submit Exam Now ✅'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default TakeExam;