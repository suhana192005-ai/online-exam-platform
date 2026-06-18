import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Home from './components/Home';
import Login from './components/Login';
import Register from './components/Register';
import StudentDashboard from './components/StudentDashboard';
import AdminDashboard from './components/AdminDashboard';
import ExamInterface from './components/ExamInterface'; 
import StudentResult from './components/StudentResult'; 
import ViewStatistics from './components/ViewStatistics';
import AdminExamStats from './components/AdminExamStats';
import Profile from './components/Profile'; 
import CreateExam from './components/CreateExam'; 
import ResultDetail from './components/ResultDetail';
import StudentList from './components/StudentList'; 
import EditExam from './components/EditExam';
const ProtectedRoute = ({ children, roleRequired }) => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    if (!token) return <Navigate to="/login" />; 
    if (roleRequired && role !== roleRequired) return <Navigate to="/login" />; 
    
    return children;
};
function App() {
    return (
        <Router>
            <div className="py-0"> 
                <Routes>
                    {/* --- PUBLIC ROUTES (Navbar Removed) --- */}
                    <Route path="/" element={<Home />} /> 
                    <Route path="/login" element={<Login />} /> 
                    <Route path="/register" element={<Register />} />
                     {/* --- STUDENT ROUTES --- */}
                    <Route 
                        path="/student-dashboard" 
                        element={
                            <ProtectedRoute roleRequired="student">
                                <StudentDashboard />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/exam/:examId" 
                        element={
                            <ProtectedRoute roleRequired="student">
                                <ExamInterface />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/my-results" 
                        element={
                            <ProtectedRoute roleRequired="student">
                                <StudentResult />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/view-statistics" 
                        element={
                            <ProtectedRoute roleRequired="student">
                                <ViewStatistics />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/result-detail" 
                        element={
                            <ProtectedRoute roleRequired="student">
                                <ResultDetail />
                            </ProtectedRoute>
                        } 
                    />
                    {/* --- ADMIN ROUTES --- */}
                    <Route 
                        path="/admin-dashboard" 
                        element={
                            <ProtectedRoute roleRequired="admin">
                                <AdminDashboard />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/admin/create-exam"
                        element={
                             <ProtectedRoute roleRequired="admin">
                                     <CreateExam />
                             </ProtectedRoute>
                        } 
                    />
                    <Route path="/admin/edit-exam/:id" element={<EditExam />} />
                    <Route 
                        path="/admin/students" 
                        element={
                            <ProtectedRoute roleRequired="admin">
                                <StudentList />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/admin/exam/:id/stats" 
                        element={
                            <ProtectedRoute roleRequired="admin">
                                <AdminExamStats />
                            </ProtectedRoute>
                        } 
                    />
                   {/* --- SHARED ROUTE --- */}
                    <Route 
                        path="/profile" 
                        element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        } 
                    />

                </Routes>
            </div>
        </Router>
    );
}
export default App;