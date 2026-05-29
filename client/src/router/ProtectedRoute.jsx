// client/src/router/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader'; // Assuming you have a Loader component

const ProtectedRoute = ({ component: Component }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <Loader />; // Show loader while authentication state is resolving
    }

    // If there's no authenticated user, redirect to login/auth page
    if (!user) {
        return <Navigate to="/auth" replace />;
    }

    // Optional: If you want to restrict this specific route to ONLY 'customer'
    // if (user.role !== 'customer' && user.role !== 'admin') { // Allow admin to view own profile too
    //     return <Navigate to="/" replace />; // Or a more specific forbidden page
    // }

    return <Component />;
};

export default ProtectedRoute;