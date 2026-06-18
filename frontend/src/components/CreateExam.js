import React, { useState, useCallback, memo } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// --- LOGO IMPORT ---
import logo from '../assets/logo.png'; 

// --- QUESTION BUILDER COMPONENT ---
const QuestionItem = memo(({ index, q, handleQuestionChange, removeQuestion, forceInputStyle, questionsLength }) => {
    return (
        <div className="card border-0 mb-4 shadow-sm" style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid rgba(215, 202, 202, 0.05)' }}>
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
                        
                        {questionsLength > 1 && (
                            <button type="button" className="btn btn-sm btn-outline-danger fw-bold px-3 rounded-pill" onClick={() => removeQuestion(index)}>
                                Delete
                            </button>
                        )}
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
                {q.type === 'mcq' && (
                    <div className="row g-3 mb-4">
                        {['a', 'b', 'c', 'd'].map(opt => (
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
                                    className={`btn btn-sm rounded-circle fw-bold ${q.correct_option === choice ? 'shadow-sm' : 'btn-outline-secondary'}`}
                                    style={{ 
                                        width: '42px', height: '42px', transition: 'all 0.2s ease',
                                        background: q.correct_option === choice ? 'linear-gradient(135deg, #4A7DF0 0%, #9055FF 100%)' : 'transparent',
                                        color: q.correct_option === choice ? '#ffffff' : '#444444',
                                        border: q.correct_option === choice ? 'none' : '1px solid #ced4da'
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

// --- MAIN EXAM BUILDER ---
const CreateExam = () => {
    const [title, setTitle] = useState('');
    const [duration, setDuration] = useState(30);
    const [attemptsAllowed, setAttemptsAllowed] = useState(1);
    
    // States to handle premium pricing (initialized as empty string)
    const [isPremium, setIsPremium] = useState(false);
    const [price, setPrice] = useState('');
    
    const [questions, setQuestions] = useState([
        { type: 'mcq', text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A' }
    ]);
    const [isSaving, setIsSaving] = useState(false);
    
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const forceInputStyle = {
        color: '#333333',
        backgroundColor: '#e2e8ee',
        border: '1px solid transparent'
    };

    // Constants for constraints
    const MAX_DURATION = 120;
    const MAX_ATTEMPTS = 10;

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
            
            if (field === 'type' && value === 'true_false') {
                newQuestions[index].option_a = 'True';
                newQuestions[index].option_b = 'False';
                newQuestions[index].correct_option = 'True'; 
            }
            return newQuestions;
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!token) {
            alert("No authorization token found. Please log in again.");
            navigate('/login');
            return;
        }

        const parsedDuration = parseInt(duration, 10);
        if (!parsedDuration || parsedDuration < 1 || parsedDuration > MAX_DURATION) {
            return alert(`Please set a valid duration (1 - ${MAX_DURATION} mins).`);
        }

        const parsedAttempts = parseInt(attemptsAllowed, 10);
        if (!parsedAttempts || parsedAttempts < 1 || parsedAttempts > MAX_ATTEMPTS) {
            return alert(`Please set valid attempts (1 - ${MAX_ATTEMPTS}).`);
        }

        setIsSaving(true);
        try {
            const payload = { 
                title: title.trim(), 
                duration: parsedDuration, 
                attempts_allowed: parsedAttempts,
                price: price === '' ? 0 : parseFloat(price), 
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

            await axios.post('http://localhost:5000/api/admin/create-exam', payload, { 
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json' 
                } 
            });
            
            alert("✅ Exam Created Successfully!");
            navigate('/admin-dashboard');
            
        } catch (err) {
            console.error("Save Error:", err.response || err);
            setIsSaving(false);
            
            if (err.response && err.response.status === 401) {
                alert("Session Expired: Your login token is invalid. Please log out and log back in.");
            } else {
                alert(`❌ Server Error: ${err.response?.data?.message || err.message}`);
            }
        }
    };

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
                            <span className="badge text-white fw-bold tracking-widest mt-2" style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)' }}>DEPLOYMENT SUITE</span>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {/* TRIO 1: Exam Title */}
                            <div className="mb-4">
                                <label className="small fw-bold mb-2 d-block text-uppercase" style={{ color: '#4A7DF0' }}>Exam Title</label>
                                <input 
                                    type="text" 
                                    className="form-control border-0 p-3 shadow-sm custom-placeholder fw-bold" 
                                    style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ffffff', fontSize: '1.1rem' }} 
                                    value={title} 
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === '' || /^[a-zA-Z\s]*$/.test(val)) {
                                            setTitle(val);
                                        }
                                    }} 
                                    placeholder="e.g. Final Semester Exam" 
                                    required 
                                />
                                <small className="text-light opacity-50 mt-1 d-block" style={{ fontSize: '0.75rem' }}>Numbers and special characters are not allowed.</small>
                            </div>

                            {/* TRIO 2: Duration */}
                            <div className="mb-4">
                                <label className="small fw-bold mb-2 d-block text-uppercase" style={{ color: '#4A7DF0' }}>Duration (Minutes)</label>
                                <input 
                                    type="text" 
                                    inputMode="numeric"
                                    className="form-control border-0 p-3 shadow-sm custom-placeholder fw-bold" 
                                    // 🛠️ UPDATED: Added explicitly white color and matched font size
                                    style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ffffff', fontSize: '1.1rem' }}
                                    value={duration} 
                                    onChange={(e) => {
                                        const numericVal = e.target.value.replace(/\D/g, ''); 
                                        if (numericVal === '') {
                                            setDuration('');
                                        } else {
                                            setDuration(Math.min(MAX_DURATION, parseInt(numericVal, 10)));
                                        }
                                    }} 
                                    placeholder={`Max ${MAX_DURATION} mins`}
                                    required 
                                />
                            </div>

                            {/* TRIO 3: Max Attempts */}
                            <div className="mb-4">
                                <label className="small fw-bold mb-2 d-block text-uppercase" style={{ color: '#4A7DF0' }}>Max Attempts</label>
                                <input 
                                    type="text" 
                                    inputMode="numeric"
                                    className="form-control border-0 p-3 shadow-sm custom-placeholder fw-bold" 
                                    // 🛠️ UPDATED: Added explicitly white color and matched font size
                                    style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ffffff', fontSize: '1.1rem' }}
                                    value={attemptsAllowed} 
                                    onChange={(e) => {
                                        const numericVal = e.target.value.replace(/\D/g, ''); 
                                        if (numericVal === '') {
                                            setAttemptsAllowed('');
                                        } else {
                                            setAttemptsAllowed(Math.min(MAX_ATTEMPTS, parseInt(numericVal, 10)));
                                        }
                                    }} 
                                    placeholder={`Max ${MAX_ATTEMPTS} attempts`}
                                    required 
                                />
                            </div>

                            {/* Premium Toggle & Pricing Control */}
                            <div className="mb-4 p-3 rounded-4" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                                <div className="form-check form-switch mb-3">
                                    <input 
                                        className="form-check-input" 
                                        type="checkbox" 
                                        id="premiumToggle"
                                        checked={isPremium}
                                        style={{ cursor: 'pointer' }}
                                        onChange={(e) => {
                                            setIsPremium(e.target.checked);
                                            // Reset to empty string if they turn premium off
                                            if(!e.target.checked) setPrice(''); 
                                        }}
                                    />
                                    <label className="form-check-label fw-bold text-white ms-2" htmlFor="premiumToggle" style={{ fontSize: '0.9rem' }}>
                                        ⭐ Mark as Premium Exam
                                    </label>
                                </div>
                                
                                {isPremium && (
                                    <div className="mt-3">
                                        <label className="small fw-bold mb-2 d-block text-uppercase" style={{ color: '#FFBA00' }}>
                                            Set Premium Price (Max ₹100)
                                        </label>
                                        <input 
                                            type="text" 
                                            inputMode="numeric"
                                            className="form-control p-3 shadow-none custom-placeholder fw-bold" 
                                            style={{ 
                                                backgroundColor: '#1a1220', 
                                                color: '#ffffff', 
                                                fontSize: '1.2rem',
                                                border: '1px solid rgba(255, 186, 0, 0.5)',
                                                caretColor: '#FFBA00'
                                            }}
                                            value={price}
                                            onChange={(e) => {
                                                const numericVal = e.target.value.replace(/\D/g, '');
                                                if (numericVal === '') {
                                                    setPrice('');
                                                } else {
                                                    setPrice(Math.min(100, parseInt(numericVal, 10)));
                                                }
                                            }}
                                            placeholder="e.g. 10"
                                            required
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="mt-5 pt-3">
                                <button type="submit" className="btn w-100 p-3 fw-bold text-white rounded-4 shadow mb-3" disabled={isSaving} style={{ background: 'linear-gradient(90deg, #4A7DF0 0%, #9055FF 100%)', border: 'none' }}>
                                    {isSaving ? "SYNCING TO FLASK..." : "PUBLISH EXAM 🚀"}
                                </button>
                                <button type="button" className="btn btn-outline-light w-100 p-3 fw-bold rounded-4" onClick={() => navigate(-1)}>
                                    DISCARD CHANGES
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* RIGHT SIDE: Scrollable Question Bank */}
                    <div className="col-lg-9 p-4 p-xl-5">
                        <div className="d-flex justify-content-between align-items-center mb-5 border-bottom pb-4">
                            <div>
                                <h3 className="fw-bold mb-1 text-dark" style={{ color: '#25182E' }}>Question Bank Configuration</h3>
                                <p className="text-secondary mb-0 small">Add and format your exam questions below.</p>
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

export default CreateExam;