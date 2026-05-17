// ============================================================
// pages/LoginPage.js - Authentication Page
// ============================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.firstName}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // ── Quick fill demo credentials ───────────────────────────
  const fillDemo = (role) => {
    if (role === 'admin') {
      setForm({ email: 'admin@company.com', password: 'Admin@1234' });
    } else {
      setForm({ email: 'rahul@company.com', password: 'Employee@1234' });
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div className="text-center mb-4">
          <div style={{
            width: 56, height: 56,
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 8px 24px rgba(37,99,235,0.3)',
          }}>
            <i className="bi bi-building-fill text-white fs-4" />
          </div>
          <h3 style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.5rem' }}>
            PayrollPro
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
            Employee Payroll Management System
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <div className="input-group">
              <span className="input-group-text bg-white">
                <i className="bi bi-envelope text-muted" />
              </span>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label">Password</label>
            <div className="input-group">
              <span className="input-group-text bg-white">
                <i className="bi bi-lock text-muted" />
              </span>
              <input
                type={showPass ? 'text' : 'password'}
                name="password"
                className="form-control"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPass(!showPass)}
              >
                <i className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'}`} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 py-2 fw-600"
            disabled={loading}
            style={{ borderRadius: 8, fontWeight: 600 }}
          >
            {loading ? (
              <><span className="spinner-border spinner-border-sm me-2" />Signing in...</>
            ) : (
              <><i className="bi bi-box-arrow-in-right me-2" />Sign In</>
            )}
          </button>
        </form>

        {/* Demo credentials */}
        <div className="mt-4 p-3" style={{
          background: '#f8fafc',
          borderRadius: 10,
          border: '1px solid #e2e8f0',
        }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: 8 }}>
            🔐 DEMO CREDENTIALS
          </p>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary flex-grow-1"
              onClick={() => fillDemo('admin')}
            >
              <i className="bi bi-shield-fill me-1" /> Admin Login
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-success flex-grow-1"
              onClick={() => fillDemo('employee')}
            >
              <i className="bi bi-person-fill me-1" /> Employee Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
