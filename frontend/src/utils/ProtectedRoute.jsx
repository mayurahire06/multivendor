// src/components/auth/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // or a spinner — session is still being restored

  if (!user) return <Navigate to="/login" replace />;

  // user.roles is an array like ["ADMIN", "VENDOR", "CUSTOMER"]
  if (allowedRoles && !allowedRoles.some(r => user.roles?.includes(r.toUpperCase()))) {
    return <Navigate to="/" replace />; // logged in but wrong role
  }

  return children;
};

export default ProtectedRoute;