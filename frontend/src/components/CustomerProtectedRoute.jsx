import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Loader2 } from 'lucide-react';

/**
 * CustomerProtectedRoute: Protects private customer pages (e.g., checkout, order history)
 * Opens the Phone OTP AuthModal if user is not authenticated.
 */
export default function CustomerProtectedRoute({ children }) {
  const { currentUser, loading, setAuthModalOpen } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !currentUser) {
      setAuthModalOpen(true);
    }
  }, [loading, currentUser, setAuthModalOpen]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-3" />
        <p className="text-xs font-bold text-gray-500">Checking authentication...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-3xl border border-gray-100 shadow-xl text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div>
          <h3 className="text-lg font-black text-gray-900">Authentication Required</h3>
          <p className="text-xs text-gray-500 mt-1">
            Please sign in with your verified mobile number to proceed with your order.
          </p>
        </div>
        <button
          onClick={() => setAuthModalOpen(true)}
          className="w-full py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-black text-xs shadow-md shadow-brand-500/25 transition-all"
        >
          Sign In with Mobile OTP
        </button>
      </div>
    );
  }

  return children;
}
