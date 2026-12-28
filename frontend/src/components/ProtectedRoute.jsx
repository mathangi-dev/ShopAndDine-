import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="spinner-center">
        <Loader2 size={22} className="spin" /> Loading account...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h2 className="font-display" style={{ marginBottom: 8 }}>Admin Access Required</h2>
          <p style={{ color: 'var(--muted)', maxWidth: 420, margin: '0 auto' }}>
            Your account does not have administrator permissions to view the Admin Panel.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
