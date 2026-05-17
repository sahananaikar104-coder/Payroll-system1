// ============================================================
// pages/ProfilePage.js - User Profile & Settings
// ============================================================

import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user } = useAuth();
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const handlePassChange = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    try {
      await axios.put('/auth/change-password', {
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const avatarColors = ['#2563eb','#7c3aed','#059669','#d97706','#dc2626'];
  const avatarBg = avatarColors[(user?.firstName?.charCodeAt(0) || 0) % avatarColors.length];
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase();

  const fmt = (n) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-1">My Profile</h4>
        <p className="text-muted mb-0" style={{ fontSize: '0.875rem' }}>
          View your account details and manage settings
        </p>
      </div>

      <div className="row g-4">
        {/* Profile Info Card */}
        <div className="col-lg-4">
          <div className="content-card text-center p-4">
            {/* Avatar */}
            <div style={{
              width: 90, height: 90,
              borderRadius: '50%',
              background: avatarBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', fontWeight: 800, color: '#fff',
              margin: '0 auto 16px',
              boxShadow: `0 8px 24px ${avatarBg}50`,
            }}>
              {initials}
            </div>

            <h5 className="fw-bold mb-1">{user?.firstName} {user?.lastName}</h5>
            <p className="text-muted mb-1" style={{ fontSize: '0.875rem' }}>{user?.designation}</p>
            <span className={`badge ${user?.role === 'admin' ? 'bg-primary' : 'bg-success'} mb-3`}>
              {user?.role === 'admin' ? '⚡ Administrator' : '👤 Employee'}
            </span>

            <div className="border-top pt-3">
              {[
                { icon: 'bi-envelope', value: user?.email },
                { icon: 'bi-building', value: user?.department },
                { icon: 'bi-person-badge', value: user?.employeeId },
              ].map(({ icon, value }) => (
                <div key={icon} className="d-flex align-items-center gap-2 mb-2" style={{ fontSize: '0.875rem' }}>
                  <i className={`bi ${icon} text-muted`} style={{ width: 18 }} />
                  <span>{value}</span>
                </div>
              ))}
            </div>

            <div className="mt-3">
              <span className={`badge-status badge-${user?.status || 'active'}`}>
                {user?.status || 'active'}
              </span>
            </div>
          </div>
        </div>

        {/* Details + Password */}
        <div className="col-lg-8">
          {/* Personal & Job Details */}
          <div className="content-card mb-4">
            <div className="content-card-header">
              <h6 className="mb-0 fw-bold">
                <i className="bi bi-person-fill me-2 text-primary" />Employment Details
              </h6>
            </div>
            <div className="content-card-body">
              <div className="row g-3">
                {[
                  { label: 'Full Name', value: `${user?.firstName} ${user?.lastName}` },
                  { label: 'Employee ID', value: user?.employeeId, mono: true },
                  { label: 'Email', value: user?.email },
                  { label: 'Department', value: user?.department },
                  { label: 'Designation', value: user?.designation },
                  { label: 'Employment Type', value: user?.employmentType || 'Full-time' },
                ].map(({ label, value, mono }) => (
                  <div className="col-md-4" key={label}>
                    <div style={{
                      background: '#f8fafc',
                      borderRadius: 8,
                      padding: '12px 14px',
                      border: '1px solid #e2e8f0',
                    }}>
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {label}
                      </div>
                      <div style={{ fontWeight: 600, marginTop: 4, fontFamily: mono ? 'JetBrains Mono, monospace' : 'inherit' }}>
                        {value || '—'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Salary info for employees */}
              {user?.role === 'employee' && user?.salaryStructure && (
                <div className="mt-4">
                  <h6 className="fw-bold mb-3" style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    SALARY OVERVIEW
                  </h6>
                  <div className="row g-2">
                    {[
                      { label: 'Basic Pay', value: fmt(user.salaryStructure.basicPay), color: '#2563eb' },
                      { label: 'HRA', value: fmt(user.salaryStructure.hra || user.salaryStructure.basicPay * 0.4), color: '#059669' },
                      { label: 'PF Deduction', value: `${user.salaryStructure.pfDeduction || 12}%`, color: '#dc2626' },
                    ].map(({ label, value, color }) => (
                      <div className="col-md-4" key={label}>
                        <div style={{
                          background: '#fff',
                          border: `2px solid ${color}20`,
                          borderLeft: `4px solid ${color}`,
                          borderRadius: 8,
                          padding: '10px 14px',
                        }}>
                          <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>{label}</div>
                          <div style={{ fontWeight: 700, color, fontSize: '1.1rem' }}>{value}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Change Password */}
          <div className="content-card">
            <div className="content-card-header">
              <h6 className="mb-0 fw-bold">
                <i className="bi bi-shield-lock-fill me-2 text-warning" />Change Password
              </h6>
            </div>
            <div className="content-card-body">
              <form onSubmit={handlePassChange}>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Current Password</label>
                    <input
                      type="password"
                      className="form-control"
                      value={passForm.currentPassword}
                      onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">New Password</label>
                    <input
                      type="password"
                      className="form-control"
                      value={passForm.newPassword}
                      onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Confirm New Password</label>
                    <input
                      type="password"
                      className="form-control"
                      value={passForm.confirmPassword}
                      onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <button type="submit" className="btn btn-warning fw-semibold" disabled={saving}>
                    {saving
                      ? <><span className="spinner-border spinner-border-sm me-2" />Updating...</>
                      : <><i className="bi bi-lock-fill me-2" />Update Password</>
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
