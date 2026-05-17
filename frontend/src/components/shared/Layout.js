// ============================================================
// components/shared/Layout.js - Main App Layout
// ============================================================

import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const Layout = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  // ── Get avatar initials ───────────────────────────────────
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase();
  const avatarColors = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626'];
  const avatarBg = avatarColors[(user?.firstName?.charCodeAt(0) || 0) % avatarColors.length];

  // ── Admin navigation items ────────────────────────────────
  const adminNav = [
    { to: '/dashboard',  icon: 'bi-grid-1x2-fill',   label: 'Dashboard' },
    { to: '/employees',  icon: 'bi-people-fill',      label: 'Employees' },
    { to: '/payroll',    icon: 'bi-cash-coin',         label: 'Payroll' },
    { to: '/attendance', icon: 'bi-calendar2-check-fill', label: 'Attendance' },
  ];

  // ── Employee navigation items ─────────────────────────────
  const employeeNav = [
    { to: '/my-payslips', icon: 'bi-receipt',       label: 'My Payslips' },
    { to: '/profile',     icon: 'bi-person-fill',    label: 'My Profile' },
  ];

  const navItems = isAdmin ? adminNav : employeeNav;

  return (
    <div className="d-flex">
      {/* ── Sidebar ──────────────────────────────────────── */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="d-flex align-items-center gap-2">
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, fontSize: '1rem',
            }}>P</div>
            <div>
              <h4 className="mb-0">PayrollPro</h4>
              <small>Management System</small>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">
            {isAdmin ? 'Administration' : 'My Workspace'}
          </div>

          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <i className={`bi ${item.icon}`} />
              {item.label}
            </NavLink>
          ))}

          {/* Common links */}
          <div className="nav-section-label mt-3">Account</div>
          <NavLink
            to="/profile"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <i className="bi bi-person-circle" />
            Profile
          </NavLink>
        </nav>

        {/* Sidebar Footer - User info */}
        <div className="sidebar-footer">
          <div className="d-flex align-items-center gap-2">
            <div className="avatar" style={{ background: avatarBg }}>{initials}</div>
            <div className="flex-grow-1 overflow-hidden">
              <div style={{ color: '#fff', fontSize: '0.8rem', fontWeight: 600 }}>
                {user?.firstName} {user?.lastName}
              </div>
              <div style={{ color: '#64748b', fontSize: '0.7rem' }}>
                {user?.role === 'admin' ? '⚡ Administrator' : user?.designation}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────── */}
      <div className="main-content flex-grow-1">
        {/* Topbar */}
        <header className="topbar">
          <div className="d-flex align-items-center gap-3">
            {/* Mobile hamburger */}
            <button
              className="btn btn-link d-md-none"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <i className="bi bi-list fs-4" />
            </button>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Welcome back,</span>{' '}
              <strong style={{ fontSize: '0.9rem' }}>{user?.firstName}</strong>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3">
            {/* Role badge */}
            <span className={`badge ${isAdmin ? 'bg-primary' : 'bg-success'}`}>
              {isAdmin ? 'Admin' : 'Employee'}
            </span>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="btn btn-sm btn-outline-danger"
            >
              <i className="bi bi-box-arrow-right me-1" />
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content fade-in">
          <Outlet />
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 999,
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
