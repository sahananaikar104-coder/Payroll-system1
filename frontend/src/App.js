// ============================================================
// App.js - Main App with Routing
// ============================================================

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import EmployeesPage from './pages/EmployeesPage';
import PayrollPage from './pages/PayrollPage';
import PayslipPage from './pages/PayslipPage';
import AttendancePage from './pages/AttendancePage';
import ProfilePage from './pages/ProfilePage';
import MyPayslipsPage from './pages/MyPayslipsPage';

// Layout
import Layout from './components/shared/Layout';

// ─── Protected Route wrapper ──────────────────────────────────
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center vh-100">
      <div className="spinner-border text-primary" />
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;

  return children;
};

// ─── App Routes ───────────────────────────────────────────────
const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" replace />} />

      {/* Protected */}
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />

        {/* Admin routes */}
        <Route path="dashboard" element={
          <ProtectedRoute adminOnly><DashboardPage /></ProtectedRoute>
        } />
        <Route path="employees" element={
          <ProtectedRoute adminOnly><EmployeesPage /></ProtectedRoute>
        } />
        <Route path="payroll" element={
          <ProtectedRoute adminOnly><PayrollPage /></ProtectedRoute>
        } />
        <Route path="payroll/:id" element={
          <ProtectedRoute><PayslipPage /></ProtectedRoute>
        } />
        <Route path="attendance" element={
          <ProtectedRoute adminOnly><AttendancePage /></ProtectedRoute>
        } />

        {/* Employee routes */}
        <Route path="my-payslips" element={
          <ProtectedRoute><MyPayslipsPage /></ProtectedRoute>
        } />
        <Route path="profile" element={
          <ProtectedRoute><ProfilePage /></ProtectedRoute>
        } />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
      </Router>
    </AuthProvider>
  );
}

export default App;
