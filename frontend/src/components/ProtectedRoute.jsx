// src/components/ProtectedRoute.jsx
// -----------------------------------
// Wraps any route that requires login.
// If the user is not logged in → redirect to /login automatically.

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  // If no user in context → send to login page
  return user ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
