import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute Wrapper
 * Enforces authentication and role-based access control.
 * 
 * @param {React.ReactNode} children - The component to render if authorized
 * @param {Array<string>} allowedRoles - Roles allowed to access the route (e.g. ['manager'])
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // If AuthContext is still loading, return a blank screen or a loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        Loading...
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect if user's role is not authorized for this route
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    console.warn(`User with role '${user.role}' is unauthorized to access this route.`);
    
    if (user.role === 'manager') {
      return <Navigate to="/manager" replace />;
    } else if (user.role === 'employee') {
      return <Navigate to="/employee" replace />;
    } else {
      // Stale role (like 'MEMBER' or 'student') from another local project. Reset session.
      console.warn(`Unrecognized role '${user.role}'. Resetting local storage session.`);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      return null;
    }
  }

  return children;
};

export default ProtectedRoute;
