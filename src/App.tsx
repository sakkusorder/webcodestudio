import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Home } from './pages/Home';
import { AdminVerification } from './pages/AdminVerification';
import { AdminDashboard } from './pages/AdminDashboard';

const ProtectedAdminRoute = ({ children }: { children: React.ReactNode }) => {
  const hasAdminAccess = localStorage.getItem('wcs_admin_access') === 'true';
  if (!hasAdminAccess) {
    return <Navigate to="/wcs-admin-verify" replace />;
  }
  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/wcs-admin-verify" element={<AdminVerification />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
