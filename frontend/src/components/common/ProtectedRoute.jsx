import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const ProtectedRoute = ({ adminOnly = false, allowedRoles = [], redirectPath = '/login' }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const token = localStorage.getItem('token');

  if (isAuthenticated && !token) {
    return <Navigate to={redirectPath} replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-snow-canvas">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-lavender-wash border-t-royal-signal rounded-full animate-spin"></div>
          <span className="font-sans text-[14px] text-ash-helper font-medium">Loading session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  const activeRoles = allowedRoles.length > 0 ? allowedRoles : (adminOnly ? ['admin'] : []);
  if (activeRoles.length > 0 && user && !activeRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
