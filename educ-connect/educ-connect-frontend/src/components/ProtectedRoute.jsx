import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const role = localStorage.getItem('userRole');

  if (!role) return <Navigate to="/login" replace />;
  if (adminOnly && role !== 'ADMIN') return <Navigate to="/dashboard" replace />;

  return children;
};

export default ProtectedRoute;
