import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminProtectedRoute({ children }) {
  const location = useLocation();
  const adminAuth = api.checkAdminAuth();
  const { currentUser } = useAuth();

  // Allow access if admin token exists in localStorage OR if Firebase user is logged in
  const isAuthorized = Boolean(adminAuth && adminAuth.token);

  if (!isAuthorized) {
    // Redirect to admin login while preserving intended route
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}
