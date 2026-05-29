//old code for firebase 

// import { Navigate, Outlet } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// const AdminRoute = () => {
//   const { user, loading } = useAuth();

//   if (loading) return <div>Loading...</div>;
//   return user?.isAdmin || user?.isChef ? <Outlet /> : <Navigate to="/login" />;
// };

// export default AdminRoute;


//.....................................................//

//run in local machine firebase new 

// import { Navigate, Outlet } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// const AdminRoute = () => {
//   const { user, loading } = useAuth();

//   if (loading) return <div>Loading...</div>;

//   //we are bypassing the auth for checking the admin  //  if (!user ) {
  
//   if (!user || (!user.isAdmin && !user.isChef)) {
  
//     return <Navigate to="/login" replace />;
//   }

//   return <Outlet />;
// };

// export default AdminRoute;

// client/src/router/AdminRoutes.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const AdminRoute = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <Loader />;
    }

    // If there's no authenticated user OR user is not an admin, redirect to login
    // The AuthContext now correctly identifies user.role based on the 'users' collection
    if (!user || user.role !== 'admin') {
        return <Navigate to="/auth" replace />; // Redirect to the new AuthPage
    }

    return <Outlet />;
};

export default AdminRoute;