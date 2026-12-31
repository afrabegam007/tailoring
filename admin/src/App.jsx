import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AdminRouteGuard from './components/AdminRouteGuard';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminForgotPasswordPage from './pages/AdminForgotPasswordPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminResetPasswordPage from './pages/AdminResetPasswordPage';
import AdminSetupPage from './pages/AdminSetupPage';

function ScrollOnNavigation() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    return undefined;
  }, [location.pathname]);
  return null;
}

export default function App() {
  return <BrowserRouter basename={import.meta.env.VITE_APP_BASE?.replace(/\/$/, '') || '/'}>
    <ScrollOnNavigation />
    <div className="min-h-screen bg-ivory text-wine">
      <Routes>
        <Route path="/login" element={<AdminLoginPage />} />
        <Route path="/setup" element={<AdminSetupPage />} />
        <Route path="/forgot-password" element={<AdminForgotPasswordPage />} />
        <Route path="/reset-password" element={<AdminResetPasswordPage />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<AdminRouteGuard><AdminDashboardPage /></AdminRouteGuard>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  </BrowserRouter>;
}
