// ============================================================
// pages/MyPayslipsPage.js - Employee's own payslip history
// ============================================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const MONTHS = ['','January','February','March','April','May','June',
  'July','August','September','October','November','December'];

const MyPayslipsPage = () => {
  const navigate = useNavigate();
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/payroll/my-payslips')
      .then((r) => setPayslips(r.data.payslips))
      .catch(() => toast.error('Failed to load payslips'))
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

  // Calculate YTD totals
  const ytd = payslips.reduce((acc, p) => ({
    gross: acc.gross + (p.grossSalary || 0),
    net: acc.net + (p.netSalary || 0),
    tax: acc.tax + (p.deductions?.tax || 0),
    pf: acc.pf + (p.deductions?.pf || 0),
  }), { gross: 0, net: 0, tax: 0, pf: 0 });

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-1">My Payslips</h4>
        <p className="text-muted mb-0" style={{ fontSize: '0.875rem' }}>
          View and download your monthly payslips
        </p>
      </div>

      {/* YTD Summary */}
      {payslips.length > 0 && (
        <div className="row g-3 mb-4">
          {[
            { label: 'YTD Gross Salary', value: fmt(ytd.gross), icon: 'bi-graph-up-arrow', color: '#2563eb', bg: '#dbeafe' },
            { label: 'YTD Net Pay', value: fmt(ytd.net), icon: 'bi-wallet2', color: '#059669', bg: '#d1fae5' },
            { label: 'YTD Tax Deducted', value: fmt(ytd.tax), icon: 'bi-percent', color: '#dc2626', bg: '#fee2e2' },
            { label: 'YTD PF Contribution', value: fmt(ytd.pf), icon: 'bi-piggy-bank', color: '#7c3aed', bg: '#ede9fe' },
          ].map((s) => (
            <div className="col-md-3 col-sm-6" key={s.label}>
              <div className="stat-card">
                <div className="icon-wrap" style={{ background: s.bg }}>
                  <i className={`bi ${s.icon}`} style={{ color: s.color }} />
                </div>
                <div className="stat-value" style={{ fontSize: '1.3rem' }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Payslips List */}
      <div className="content-card">
        <div className="content-card-header">
          <h6 className="mb-0 fw-bold">Payslip History</h6>
          <span className="badge bg-light text-muted">{payslips.length} records</span>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
          ) : payslips.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-receipt fs-1 d-block mb-2" />
              <p>No payslips available yet.</p>
              <small>Your payslips will appear here once payroll is processed by HR.</small>
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Working Days</th>
                  <th>Present Days</th>
                  <th>Gross Salary</th>
                  <th>Deductions</th>
                  <th>Net Pay</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payslips.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <strong>{MONTHS[p.month]} {p.year}</strong>
                    </td>
                    <td>{p.workingDays}</td>
                    <td>
                      <span style={{ color: p.presentDays < p.workingDays ? '#d97706' : '#059669', fontWeight: 600 }}>
                        {p.presentDays}
                      </span>
                    </td>
                    <td>{fmt(p.grossSalary)}</td>
                    <td className="text-danger">{fmt(p.totalDeductions)}</td>
                    <td className="text-success fw-bold">{fmt(p.netSalary)}</td>
                    <td>
                      <span className={`badge-status badge-${p.status}`}>{p.status}</span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => navigate(`/payroll/${p._id}`)}
                      >
                        <i className="bi bi-eye me-1" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyPayslipsPage;
