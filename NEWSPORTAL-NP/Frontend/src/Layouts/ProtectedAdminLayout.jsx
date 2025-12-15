// src/layouts/ProtectedAdminLayout.jsx
import { Outlet } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminLayout from './AdminLayout'; // Your sidebar + header layout

export default function ProtectedAdminLayout() {
  return (
    <ProtectedRoute>
      <AdminLayout>
        <Outlet /> {/* All child routes render here */}
      </AdminLayout>
    </ProtectedRoute>
  );
}