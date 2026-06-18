import React, { useState, useEffect, useCallback, memo } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

// --- LOGO IMPORT ---
import logo from '../assets/logo.png'; 

// --- QUESTION BUILDER COMPONENT (Matching CreateExam exactly) ---
const QuestionItem = memo(({ index, q, handleQuestionChange, removeQuestion, forceInputStyle, questionsLength }) => {
    return (
        <div className="card border-0 mb-4 shadow-sm" style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)' }}>
            <div className="card-body p-4 p-md-5">
                
                {/* Header: Question Number & Type Selector */}
                <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
                    <div className="d-flex align-items-center gap-3">
                        <div className="d-flex align-items-center justify-content-center fw-bold rounded-circle shadow-sm" 
                             style={{ width: '45px', height: '45px', fontSize: '1.2rem', background: 'linear-gradient(135deg, #4A7DF0 0%, #9055FF 100%)', color: '#ffffff' }}>
                            {index + 1}
                        </div>
                        <h5 className="text-dark mb-0 fw-bold" style={{ color: '#25182E' }}>Question Setup</h5>
                    </div>
                    
                    <div className="d-flex gap-2 align-items-center">
                        <select 
                            className="form-select form-select-sm fw-bold shadow-none" 
                            style={{ ...forceInputStyle, borderRadius: '8px', cursor: 'pointer', border: '1px solid #dee2e6' }}
                            value={q.type || 'mcq'} 
                            onChange={(e) => handleQuestionChange(index, 'type', e.target.value)}
                        >
                            <option value="mcq">Multiple Choice</option>
                            <option value="true_false">True / False</option>
                            <option value="short_answer">Short Answer</option>
                        </select>
                        
                        <button type="button" className="btn btn-sm btn-outline-danger fw-bold px-3 rounded-pill" onClick={() => removeQuestion(index)}>
                            Delete
                        </button>
                    </div>
                </div>

                {/* Question Text Area */}
                <div className="mb-4">
                    <label className="small fw-bold mb-2 text-uppercase tracking-widest" style={{ color: '#9055FF' }}>Question Text</label>
                    <textarea 
                        className="form-control border-0 p-3 shadow-none custom-placeholder" 
                        style={{ ...forceInputStyle, borderRadius: '12px', minHeight: '100px', fontSize: '1.1rem' }}
                        placeholder="Type your question here..." 
                        value={q.text || ''} 
                        onChange={(e) => handleQuestionChange(index, 'text', e.target.value)} 
                        required 
                    />
                </div>

                {/* Dynamic Options based on Question Type */}
                {(q.type === 'mcq' || q.type === 'true_false') && (
                    <div className="row g-3 mb-4">
                        {['a', 'b', 'c', 'd'].slice(0, q.type === 'true_false' ? 2 : 4).map(opt => (
                            <div key={opt} className="col-md-6">
                                <div className="input-group shadow-sm" style={{ borderRadius: '10px', overflow: 'hidden' }}>
                                    <span className="input-group-text border-0 fw-bold px-4" style={{ backgroundColor: '#e9ecef', color: '#25182E' }}>
                                        {opt.toUpperCase()}
                                    </span>
                                    <input 
                                        type="text" 
                                        className="form-control border-0 py-2 custom-placeholder shadow-none" 
                                        style={forceInputStyle}
                                        placeholder={`Option ${opt.toUpperCase()} text...`} 
                                        value={q[`option_${opt}`] || ''} 
                                        onChange={(e) => handleQuestionChange(index, `option_${opt}`, e.target.value)} 
                                        required 
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Answer Key Section */}
                <div className="mt-2 pt-4 border-top d-flex flex-wrap align-items-center gap-3">
                    <span className="small fw-bold" style={{ color: '#25182E' }}>CORRECT ANSWER KEY:</span>
                    
                    {q.type === 'short_answer' ? (
                        <input 
                            type="text" 
                            className="form-control form-control-sm fw-bold px-3 shadow-none"
                            style={{ ...forceInputStyle, width: '250px', borderRadius: '8px', border: '2px solid #9055FF' }}
                            placeholder="Type exact correct answer..."
                            value={q.correct_option || ''}
                            onChange={(e) => handleQuestionChange(index, 'correct_option', e.target.value)}
                            required
                        />
                    ) : (
                        <div className="d-flex gap-2">
                            {['A', 'B', 'C', 'D'].slice(0, q.type === 'true_false' ? 2 : 4).map(choice => (
                                <button
                                    key={choice}
                                    type="button"
                                    onClick={() => handleQuestionChange(index, 'correct_option', choice)}
                                    className={`btn btn-sm rounded-circle fw-bold ${q.correct_option?.toUpperCase() === choice ? 'shadow-sm' : 'btn-outline-secondary'}`}
                                    style={{ 
                                        width: '42px', height: '42px', transition: 'all 0.2s ease',
                                        background: q.correct_option?.toUpperCase() === choice ? 'linear-gradient(135deg, #4A7DF0 0%, #9055FF 100%)' : 'transparent',
                                        color: q.correct_option?.toUpperCase() === choice ? '#ffffff' : '#444444',
                                        border: q.correct_option?.toUpperCase() === choice ? 'none' : '1px solid #ced4da'
                                    }}
                                >
                                    {choice}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});

// --- MAIN EXAM EDITOR ---
const EditExam = () => {
    const { id } = useParams(); 
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const [title, setTitle] = useState('');
    const [duration, setDuration] = useState(30);
    const [attemptsAllowed, setAttemptsAllowed] = useState(1);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const forceInputStyle = {
        color: '#333333',
        backgroundColor: '#f8f9fa',
        border: '1px solid transparent'
    };

    const MAX_DURATION = 180;
    const MAX_ATTEMPTS = 10;

    // Fetch existing exam data
    useEffect(() => {
        const fetchExam = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/admin/exam/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setTitle(res.data.title);
                setDuration(res.data.duration);
                setAttemptsAllowed(res.data.attempts_allowed || 1);
                
                // Ensure questions fall back to 'mcq' if type is missing from DB
                const formattedQuestions = res.data.questions.map(q => ({
                    ...q,
                    type: q.type || 'mcq'
                }));
                setQuestions(formattedQuestions);
            } catch (err) {
                console.error("Error fetching exam:", err);
                alert("Failed to load exam details.");
                navigate('/admin-dashboard');
            } finally {
                setLoading(false);
            }
        };
        fetchExam();
    }, [id, token, navigate]);

    const addQuestion = () => {
        setQuestions([...questions, { type: 'mcq', text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A' }]);
    };

    const removeQuestion = useCallback((index) => {
        setQuestions(prev => prev.filter((_, i) => i !== index));
    }, []);

    const handleQuestionChange = useCallback((index, field, value) => {
        setQuestions(prev => {
            const newQuestions = [...prev];
            newQuestions[index] = { ...newQuestions[index], [field]: value };
            
            // Auto-fill logic when switching to True/False
            if (field === 'type' && value === 'true_false') {
                newQuestions[index].option_a = 'True';
                newQuestions[index].option_b = 'False';
                newQuestions[index].correct_option = 'A'; 
            }
            return newQuestions;
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!token) {
            alert("No authorization token found. Please log in again.");
            navigate('/');
            return;
        }

        if (duration < 1 || duration > MAX_DURATION) {
            return alert(`Please set a valid duration (Max: ${MAX_DURATION} mins).`);
        }
        if (attemptsAllowed < 1 || attemptsAllowed > MAX_ATTEMPTS) {
            return alert(`Please set valid attempts (Max: ${MAX_ATTEMPTS}).`);
        }

        setIsSaving(true);
        try {
            const payload = { 
                title: title.trim(), 
                duration: parseInt(duration, 10), 
                attempts_allowed: parseInt(attemptsAllowed, 10), 
                questions: questions.map(q => ({
                    type: q.type,
                    text: q.text,
                    option_a: q.option_a || "",
                    option_b: q.option_b || "",
                    option_c: q.option_c || "",
                    option_d: q.option_d || "",
                    correct_option: q.correct_option
                }))
            };

            await axios.put(`http://localhost:5000/api/admin/exam/${id}`, payload, { 
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json' 
                } 
            });
            
            alert("✅ Exam Updated Successfully!");
            navigate('/admin-dashboard');
            
        } catch (err) {
            console.error("Update Error:", err);
            setIsSaving(false);
            if (err.response && err.response.status === 401) {
                alert("Session Expired. Please log out and log back in.");
            } else {
                alert("❌ Failed to update exam.");
            }
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center min-vh-100 bg-dark text-white">
            <div className="spinner-border text-primary me-2"></div> <strong>Loading Exam Data...</strong>
        </div>
    );

    return (
        <div style={{ backgroundColor: '#f4f7f6', minHeight: '100vh', color: '#333' }}>
            <style>{`
                .custom-placeholder::placeholder { color: #adb5bd !important; opacity: 1 !important; }
                input[type="number"]::-webkit-inner-spin-button { opacity: 1; }
                .sidebar-scroll::-webkit-scrollbar { width: 6px; }
                .sidebar-scroll::-webkit-scrollbar-thumb { background-color: rgba(255,255,255,0.2); border-radius: 10px; }
            `}</style>

            <div className="container-fluid p-0">
                <div className="row g-0">
                    
                    {/* LEFT SIDEBAR */}
                    <div className="col-lg-3 vh-100 sticky-top p-4 p-xl-5 sidebar-scroll" style={{ backgroundColor: '#25182E', overflowY: 'auto', boxShadow: '4px 0 15px rgba(0,0,0,0.1)' }}>
                        <div className="mb-5">
                            <div className="d-flex align-items-center mb-1">
                                <img src={logo} alt="Logo" style={{ height: '35px', marginRight: '10px' }} />
                                <h2 className="fw-bolder text-white mb-0">
                                    <span style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>QuizHub</span>Lab
                                </h2>
                            </div>
                            <span className="badge text-white fw-bold tracking-widest mt-2" style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)' }}>EDIT SUITE</span>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="small fw-bold mb-2 d-block text-uppercase" style={{ color: '#4A7DF0' }}>Exam Title</label>
                                <input type="text" className="form-control border-0 p-3 shadow-sm custom-placeholder fw-bold" 
                                    style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', fontSize: '1.1rem' }} 
                                    value={title} onChange={(e) => setTitle(e.target.value)} required />
                            </div>

                            <div className="mb-4">
                                <label className="small fw-bold mb-2 d-block text-uppercase" style={{ color: '#4A7DF0' }}>Duration (Minutes)</label>
                                <input type="number" className="form-control border-0 p-3 shadow-sm text-white fw-bold" 
                                    style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                                    min="1" max={MAX_DURATION} value={duration} onChange={(e) => setDuration(e.target.value)} required />
                            </div>

                            <div className="mb-5">
                                <label className="small fw-bold mb-2 d-block text-uppercase" style={{ color: '#4A7DF0' }}>Max Attempts</label>
                                <input type="number" className="form-control border-0 p-3 shadow-sm text-white fw-bold" 
                                    style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                                    min="1" max={MAX_ATTEMPTS} value={attemptsAllowed} onChange={(e) => setAttemptsAllowed(e.target.value)} required />
                            </div>

                            <div className="mt-5 pt-3">
                                <button type="submit" className="btn w-100 p-3 fw-bold text-white rounded-4 shadow mb-3" disabled={isSaving} style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', border: 'none' }}>
                                    {isSaving ? "SYNCING TO FLASK..." : "UPDATE EXAM 🔄"}
                                </button>
                                <button type="button" className="btn btn-outline-light w-100 p-3 fw-bold rounded-4 mb-5" onClick={() => navigate('/admin-dashboard')}>
                                    DISCARD CHANGES
                                </button>

                                <button type="button" className="btn btn-danger w-100 fw-bold rounded-pill" onClick={handleLogout}>
                                    Logout 🚪
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* RIGHT SIDE: Scrollable Question Bank */}
                    <div className="col-lg-9 p-4 p-xl-5">
                        <div className="d-flex justify-content-between align-items-center mb-5 border-bottom pb-4">
                            <div>
                                <h3 className="fw-bold mb-1 text-dark" style={{ color: '#25182E' }}>Edit Question Bank</h3>
                                <p className="text-secondary mb-0 small">Modify your exam format and questions below.</p>
                            </div>
                            <span className="badge bg-white shadow-sm border px-3 py-2 fs-6" style={{ color: '#25182E' }}>
                                Total: {questions.length}
                            </span>
                        </div>

                        {questions.map((q, index) => (
                            <QuestionItem 
                                key={index} 
                                index={index} 
                                q={q} 
                                handleQuestionChange={handleQuestionChange} 
                                removeQuestion={removeQuestion} 
                                forceInputStyle={forceInputStyle}
                                questionsLength={questions.length} 
                            />
                        ))}

                        <div className="text-center mt-5 mb-5 pt-3">
                            <button type="button" className="btn btn-lg rounded-pill px-5 py-3 fw-bold border-2 shadow-sm" 
                                    style={{ color: '#9055FF', borderColor: '#9055FF', backgroundColor: 'transparent' }} 
                                    onClick={addQuestion}
                                    onMouseOver={(e) => { e.target.style.backgroundColor = '#9055FF'; e.target.style.color = '#fff'; }}
                                    onMouseOut={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = '#9055FF'; }}
                            >
                                + Append New Question
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default EditExam;