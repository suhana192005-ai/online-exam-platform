import React from 'react';
import { Navigate } from 'react-router-dom';

const AdminRoute = ({ children }) => {
    // Retrieve authentication details from local storage
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role'); 

    // Redirect to login if no token is found
    if (!token) {
        return <Navigate to="/login" />;
    }

    // Redirect to student dashboard if the user is not an admin
    if (role !== 'admin') {
        alert("Access Denied: You do not have administrator privileges.");
        return <Navigate to="/student-dashboard" />;
    }

    // Render the admin component if all checks pass
    return children;
};

export default AdminRoute;