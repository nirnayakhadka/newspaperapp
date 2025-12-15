// src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import authService from '../utils/authService';

export default function ProtectedRoute({ children }) {
  if (!authService.isAuthenticated()) {
    // You can optionally pass state to preserve the intended location
    return <Navigate to="/kalpaadmin" replace state={{ from: location }} />;
  }

  return children;
}