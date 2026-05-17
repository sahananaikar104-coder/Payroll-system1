// ============================================================
// pages/PayrollPage.js - Payroll Processing & Management
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const MONTHS = [
  '', 'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

const PayrollPage = () => {
  const navigate = useNavigate();
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  // Filters
  const currentDate = new Date();
  const [filterMonth, setFilterMonth] = useState(currentDate.getMonth() + 1);
  const [filterYear, setFilterYear] = useState(currentDate.getFullYear());
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Process modal
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [processMonth, setProcessMonth] = useState(currentDate.getMonth() + 1);
  const [processYear, setProcessYear] = useState(currentDate.getFullYear());

  const fetchPayrolls = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/payroll', {
        params: { month: filterMonth, year: filterYear, status: filterStatus, page, limit: 10 },
      });
      setPayrolls(res.data.payrolls);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      toast.error('Failed to load payroll records');
    } finally {
      setLoading(false);
    }
  }, [filterMonth, filterYear, filterStatus, page]);

  useEffect(() => { fetchPayrolls(); }, [fetchPayrolls]);

  const handleProcess = async () => {
    setProcessing(true);
    try {
      const res = await axios.post('/payroll/process', {
        month: processMonth,
        year: processYear,
      });
      toast.success(res.data.message);
      setShowProcessModal(false);
      fetchPayrolls();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payroll processing failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await axios.put(`/payroll/${id}/mark-paid`);
      toast.success('Marked as paid!');
      fetchPayrolls();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const formatCurrency = (n) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

  const years = [];
  for (let y = currentDate.getFullYear(); y >= currentDate.getFullYear() - 3; y--) years.push(y);

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Payroll Management</h4>
          <p className="text-muted mb-0" style={{ fontSize: '0.875rem' }}>
            Process and manage employee payroll
          </p>
        </div>
        <button className="btn-primary-custom" onClick={() => setShowProcessModal(true)}>
          <i className="bi bi-play-circle-fill" /> Process Payroll
        </button>
      </div>

      {/* Filters */}
      <div className="content-card mb-4">
        <div className="content-card-body py-3">
          <div className="row g-2 align-items-center">
            <div className="col-md-3">
              <select className="form-select" value={filterMonth}
                onChange={(e) => { setFilterMonth(e.target.value); setPage(1); }}>
                {MONTHS.slice(1).map((m, i) => (
                  <option key={i+1} value={i+1}>{m}</option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select" value={filterYear}
                onChange={(e) => { setFilterYear(e.target.value); setPage(1); }}>
                {years.map((y) => <option key={y}>{y}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select" value={filterStatus}
                onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}>
                <option value="">All Status</option>
                <option value="draft">Draft</option>
                <option value="processed">Processed</option>
                <option value="paid">Paid</option>
              </select>
            </div>
            <div className="col-md-2">
              <button className="btn btn-outline-secondary w-100"
                onClick={() => { setFilterStatus(''); setPage(1); }}>
                <i className="bi bi-funnel me-1" /> Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Payroll Table */}
      <div className="content-card">
        <div className="table-container">
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
          ) : payrolls.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-receipt fs-1 d-block mb-2" />
              <p>No payroll records found for selected period.</p>
              <button className="btn btn-primary" onClick={() => setShowProcessModal(true)}>
                Process Payroll Now
              </button>
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Period</th>
                  <th>Gross Salary</th>
                  <th>Deductions</th>
                  <th>Net Salary</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payrolls.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div>
                        <strong>{p.employee?.firstName} {p.employee?.lastName}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          <span className="mono">{p.employee?.employeeId}</span> · {p.employee?.department}
                        </div>
                      </div>
                    </td>
                    <td>{MONTHS[p.month]} {p.year}</td>
                    <td className="text-primary fw-semibold">{formatCurrency(p.grossSalary)}</td>
                    <td className="text-danger">{formatCurrency(p.totalDeductions)}</td>
                    <td className="text-success fw-bold">{formatCurrency(p.netSalary)}</td>
                    <td>
                      <span className={`badge-status badge-${p.status}`}>{p.status}</span>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => navigate(`/payroll/${p._id}`)}
                          title="View Payslip"
                        >
                          <i className="bi bi-eye" />
                        </button>
                        {p.status === 'processed' && (
                          <button
                            className="btn btn-sm btn-outline-success"
                            onClick={() => handleMarkPaid(p._id)}
                            title="Mark as Paid"
                          >
                            <i className="bi bi-check-circle" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {totalPages > 1 && (
          <div className="d-flex justify-content-center gap-2 py-3 border-top">
            <button className="btn btn-sm btn-outline-secondary" disabled={page === 1}
              onClick={() => setPage(page - 1)}>
              <i className="bi bi-chevron-left" />
            </button>
            <span style={{ fontSize: '0.875rem', lineHeight: '31px' }}>Page {page} of {totalPages}</span>
            <button className="btn btn-sm btn-outline-secondary" disabled={page === totalPages}
              onClick={() => setPage(page + 1)}>
              <i className="bi bi-chevron-right" />
            </button>
          </div>
        )}
      </div>

      {/* ── Process Payroll Modal ─────────────────────────── */}
      {showProcessModal && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 2000 }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-play-circle-fill me-2 text-primary" />
                  Process Payroll
                </h5>
                <button className="btn-close" onClick={() => setShowProcessModal(false)} />
              </div>
              <div className="modal-body">
                <div className="alert alert-info" style={{ fontSize: '0.875rem' }}>
                  <i className="bi bi-info-circle me-2" />
                  This will calculate and process payroll for <strong>all active employees</strong>.
                  Existing records for the selected period will be updated.
                </div>
                <div className="row g-3">
                  <div className="col-7">
                    <label className="form-label fw-semibold">Month</label>
                    <select className="form-select" value={processMonth}
                      onChange={(e) => setProcessMonth(e.target.value)}>
                      {MONTHS.slice(1).map((m, i) => (
                        <option key={i+1} value={i+1}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-5">
                    <label className="form-label fw-semibold">Year</label>
                    <select className="form-select" value={processYear}
                      onChange={(e) => setProcessYear(e.target.value)}>
                      {years.map((y) => <option key={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowProcessModal(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleProcess} disabled={processing}>
                  {processing ? (
                    <><span className="spinner-border spinner-border-sm me-2" />Processing...</>
                  ) : (
                    <><i className="bi bi-play-fill me-1" />Process Now</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayrollPage;
