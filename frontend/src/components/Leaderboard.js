import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Leaderboard = () => {
    const [topStudents, setTopStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/student/leaderboard', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setTopStudents(res.data);
            } catch (err) {
                console.error("Leaderboard Error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, [token]);

    if (loading) return null; 

    const getRankDisplay = (index) => {
        if (index === 0) return '🥇';
        if (index === 1) return '🥈';
        if (index === 2) return '🥉';
        return <span className="text-muted fw-bold">#{index + 1}</span>;
    };

    return (
        // Removed mt-4 and added w-100 to make it fit its container perfectly
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white text-dark w-100">
            {/* 🛠️ UPDATED: Added text-black class and color: 'black' to ensure it is solid black */}
            <h5 className="fw-bold mb-4 text-black" style={{ whiteSpace: 'nowrap', color: 'black' }}>
                🏆 Top Performers
            </h5>
            
            <div className="table-responsive overflow-hidden">
                <table className="table table-sm table-borderless align-middle mb-0">
                    <tbody>
                        {topStudents.length > 0 ? topStudents.map((student, index) => (
                            <tr key={index} className="border-bottom border-light">
                                <td className="fs-5 px-0" style={{ width: '35px' }}>
                                    {getRankDisplay(index)}
                                </td>
                                {/* Text truncate prevents extremely long usernames from stretching the box */}
                                <td className="fw-bold text-truncate text-black" style={{ maxWidth: '100px', color: 'black' }}>
                                    {student.username}
                                </td>
                                <td className="text-end px-0">
                                    <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1">
                                        {student.avg_score}%
                                    </span>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="3" className="text-muted small text-center py-3">No exams taken yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Leaderboard;