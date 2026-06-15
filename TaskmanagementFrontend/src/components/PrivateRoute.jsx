import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    
    console.log("PrivateRoute - isAuthenticated:", isAuthenticated, "loading:", loading);

    if (loading) {
        return <div className="spinner">Loading...</div>;
    }

    if (!isAuthenticated) {
        console.log("Not authenticated, redirecting to login");
        return <Navigate to="/login" replace />;
    }

    console.log("Authenticated, rendering children");
    return children;
};

export default PrivateRoute;