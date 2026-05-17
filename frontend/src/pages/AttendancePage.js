// ============================================================
// pages/AttendancePage.js - Attendance Tracking & Management
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const MONTHS = ['','January','February','March','April','May','June',
  'July','August','September','October','November','December'];

const AttendancePage = () => {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const currentDate = new Date();
  const [filterMonth, setFilterMonth] = useState(currentDate.getMonth() + 1);
  const [filterYear, setFilterYear] = useState(currentDate.getFullYear());
  const [filterEmployee, setFilterEmployee] = useState('');

  // Mark attendance form
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [markForm, setMarkForm] = useState({
    employeeId: '', date: new Date().toISOString().split('T')[0],
    status: 'present', checkIn: '09:00', checkOut: '18:00', remarks: '',
  });

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/attendance', {
        params: {
          month: filterMonth, year: filterYear,
          employeeId: filterEmployee, limit: 100,
        },
      });
      setRecords(res.data.records);
    } catch (err) {
      toast.error('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }, [filterMonth, filterYear, filterEmployee]);

  useEffect(() => {
    fetchRecords();
    // Fetch employees for dropdown
    axios.get('/employees', { params: { limit: 100 } })
      .then((r) => setEmployees(r.data.employees))
      .catch(() => {});
  }, [fetchRecords]);

  const handleMark = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/attendance', markForm);
      toast.success('Attendance marked!');
      setShowMarkModal(false);
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark attendance');
    }
  };

  const handleGenerateMock = async () => {
    if (!window.confirm(`Generate mock attendance data for ${MONTHS[filterMonth]} ${filterYear}? This will create records for all active employees.`)) return;
    setGenerating(true);
    try {
      const res = await axios.post('/attendance/generate-mock', {
        month: filterMonth, year: filterYear,
      });
      toast.success(res.data.message);
      fetchRecords();
    } catch (err) {
      toast.error('Failed to generate mock data');
    } finally {
      setGenerating(false);
    }
  };

  // Calculate summary from records
  const summary = {
    present: records.filter((r) => r.status === 'present').length,
    absent: records.filter((r) => r.status === 'absent').length,
    leave: records.filter((r) => r.status === 'leave').length,
    halfDay: records.filter((r) => r.status === 'half-day').length,
  };

  const years = [];
  for (let y = currentDate.getFullYear(); y >= currentDate.getFullYear() - 2; y--) years.push(y);

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Attendance Management</h4>
          <p className="text-muted mb-0" style={{ fontSize: '0.875rem' }}>
            Track and manage employee attendance records
          </p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary"
            onClick={handleGenerateMock}
            disabled={generating}
          >
            {generating ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="bi bi-magic me-1" />}
            Generate Mock Data
          </button>
          <button className="btn-primary-custom" onClick={() => setShowMarkModal(true)}>
            <i className="bi bi-calendar-check-fill" /> Mark Attendance
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Present', count: summary.present, icon: 'bi-check-circle-fill', color: '#059669', bg: '#d1fae5' },
          { label: 'Absent', count: summary.absent, icon: 'bi-x-circle-fill', color: '#dc2626', bg: '#fee2e2' },
          { label: 'On Leave', count: summary.leave, icon: 'bi-calendar2-x-fill', color: '#d97706', bg: '#fef3c7' },
          { label: 'Half Day', count: summary.halfDay, icon: 'bi-slash-circle-fill', color: '#0891b2', bg: '#e0f2fe' },
        ].map((s) => (
          <div className="col-md-3 col-sm-6" key={s.label}>
            <div className="stat-card">
              <div className="icon-wrap" style={{ background: s.bg }}>
                <i className={`bi ${s.icon}`} style={{ color: s.color }} />
              </div>
              <div className="stat-value">{s.count}</div>
              <div className="stat-label">{s.label} Records</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="content-card mb-4">
        <div className="content-card-body py-3">
          <div className="row g-2">
            <div className="col-md-3">
              <select className="form-select" value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}>
                {MONTHS.slice(1).map((m, i) => (
                  <option key={i+1} value={i+1}>{m}</option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select" value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}>
                {years.map((y) => <option key={y}>{y}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <select className="form-select" value={filterEmployee}
                onChange={(e) => setFilterEmployee(e.target.value)}>
                <option value="">All Employees</option>
                {employees.map((emp) => (
                  <option key={emp._id} value={emp._id}>
                    {emp.firstName} {emp.lastName} ({emp.employeeId})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Records Table */}
      <div className="content-card">
        <div className="content-card-header">
          <h6 className="mb-0 fw-bold">
            Attendance Records — {MONTHS[filterMonth]} {filterYear}
          </h6>
          <span className="badge bg-light text-muted">{records.length} records</span>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
          ) : records.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-calendar-x fs-1 d-block mb-2" />
              No attendance records found. Generate mock data to get started.
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Hours</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <strong>{r.employee?.firstName} {r.employee?.lastName}</strong>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {r.employee?.department}
                      </div>
                    </td>
                    <td>{new Date(r.date).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className={`badge-status badge-${r.status}`}>{r.status}</span>
                    </td>
                    <td>{r.checkIn || '—'}</td>
                    <td>{r.checkOut || '—'}</td>
                    <td>{r.hoursWorked ? `${r.hoursWorked}h` : '—'}</td>
                    <td style={{ fontSize: '0.8rem', color: '#64748b' }}>{r.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Mark Attendance Modal */}
      {showMarkModal && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 2000 }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Mark Attendance</h5>
                <button className="btn-close" onClick={() => setShowMarkModal(false)} />
              </div>
              <form onSubmit={handleMark}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label">Employee *</label>
                      <select className="form-select" required
                        value={markForm.employeeId}
                        onChange={(e) => setMarkForm({ ...markForm, employeeId: e.target.value })}>
                        <option value="">Select Employee</option>
                        {employees.map((emp) => (
                          <option key={emp._id} value={emp._id}>
                            {emp.firstName} {emp.lastName} ({emp.employeeId})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label">Date *</label>
                      <input type="date" className="form-control" required
                        value={markForm.date}
                        onChange={(e) => setMarkForm({ ...markForm, date: e.target.value })} />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Status *</label>
                      <select className="form-select" required
                        value={markForm.status}
                        onChange={(e) => setMarkForm({ ...markForm, status: e.target.value })}>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="half-day">Half Day</option>
                        <option value="leave">On Leave</option>
                        <option value="holiday">Holiday</option>
                      </select>
                    </div>
                    {markForm.status === 'present' && (
                      <>
                        <div className="col-6">
                          <label className="form-label">Check In</label>
                          <input type="time" className="form-control"
                            value={markForm.checkIn}
                            onChange={(e) => setMarkForm({ ...markForm, checkIn: e.target.value })} />
                        </div>
                        <div className="col-6">
                          <label className="form-label">Check Out</label>
                          <input type="time" className="form-control"
                            value={markForm.checkOut}
                            onChange={(e) => setMarkForm({ ...markForm, checkOut: e.target.value })} />
                        </div>
                      </>
                    )}
                    <div className="col-12">
                      <label className="form-label">Remarks</label>
                      <input className="form-control" placeholder="Optional remarks"
                        value={markForm.remarks}
                        onChange={(e) => setMarkForm({ ...markForm, remarks: e.target.value })} />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowMarkModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">Save</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;
