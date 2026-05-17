// ============================================================
// pages/EmployeesPage.js - Employee CRUD Management
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const DEPARTMENTS = ['Engineering','HR','Finance','Marketing','Operations','Sales','Design','Management'];
const EMPLOYMENT_TYPES = ['Full-time','Part-time','Contract','Intern'];

const initialForm = {
  firstName: '', lastName: '', email: '', password: '',
  phone: '', gender: '', department: '', designation: '',
  employmentType: 'Full-time', status: 'active',
  salaryStructure: {
    basicPay: '', hra: '', ta: '', da: '',
    medicalAllowance: 1500, pfDeduction: 12, taxDeduction: 0,
  },
};

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  // Delete confirmation
  const [deleteId, setDeleteId] = useState(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, search, department: deptFilter, status: statusFilter };
      const res = await axios.get('/employees', { params });
      setEmployees(res.data.employees);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
    } catch (err) {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, [page, search, deptFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchEmployees, 300); // debounce search
    return () => clearTimeout(timer);
  }, [fetchEmployees]);

  // ── Form handlers ─────────────────────────────────────────
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('salary.')) {
      const key = name.split('.')[1];
      setForm((f) => ({
        ...f,
        salaryStructure: { ...f.salaryStructure, [key]: value },
      }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const openAddModal = () => {
    setEditId(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setEditId(emp._id);
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      password: '',
      phone: emp.phone || '',
      gender: emp.gender || '',
      department: emp.department,
      designation: emp.designation,
      employmentType: emp.employmentType,
      status: emp.status,
      salaryStructure: { ...emp.salaryStructure },
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (editId && !payload.password) delete payload.password;

      if (editId) {
        await axios.put(`/employees/${editId}`, payload);
        toast.success('Employee updated!');
      } else {
        await axios.post('/employees', payload);
        toast.success('Employee created!');
      }

      setShowModal(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/employees/${deleteId}`);
      toast.success('Employee deleted');
      setDeleteId(null);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const getAvatarBg = (name) => {
    const colors = ['#2563eb','#7c3aed','#059669','#d97706','#dc2626','#0891b2'];
    return colors[(name?.charCodeAt(0) || 0) % colors.length];
  };

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Employee Management</h4>
          <p className="text-muted mb-0" style={{ fontSize: '0.875rem' }}>
            {total} employees found
          </p>
        </div>
        <button className="btn-primary-custom" onClick={openAddModal}>
          <i className="bi bi-person-plus-fill" /> Add Employee
        </button>
      </div>

      {/* Filters */}
      <div className="content-card mb-4">
        <div className="content-card-body py-3">
          <div className="row g-2 align-items-center">
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by name, ID or email..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={deptFilter}
                onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }}
              >
                <option value="">All Departments</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="on-leave">On Leave</option>
              </select>
            </div>
            <div className="col-md-2">
              <button
                className="btn btn-outline-secondary w-100"
                onClick={() => { setSearch(''); setDeptFilter(''); setStatusFilter(''); setPage(1); }}
              >
                <i className="bi bi-x-circle me-1" /> Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="content-card">
        <div className="table-container">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" />
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-people fs-1 d-block mb-2" />
              No employees found
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Emp ID</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Basic Pay</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="avatar" style={{ background: getAvatarBg(emp.firstName) }}>
                          {emp.firstName?.[0]}{emp.lastName?.[0]}
                        </div>
                        <div>
                          <strong>{emp.firstName} {emp.lastName}</strong>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="mono">{emp.employeeId}</span></td>
                    <td>
                      <span className="badge bg-light text-dark">{emp.department}</span>
                    </td>
                    <td>{emp.designation}</td>
                    <td>
                      <strong>₹{(emp.salaryStructure?.basicPay || 0).toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <span className={`badge-status badge-${emp.status}`}>
                        {emp.status}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => openEditModal(emp)}
                          title="Edit"
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setDeleteId(emp._id)}
                          title="Delete"
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="d-flex justify-content-center align-items-center gap-2 py-3 border-top">
            <button
              className="btn btn-sm btn-outline-secondary"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <i className="bi bi-chevron-left" />
            </button>
            <span style={{ fontSize: '0.875rem' }}>
              Page {page} of {totalPages}
            </span>
            <button
              className="btn btn-sm btn-outline-secondary"
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
            >
              <i className="bi bi-chevron-right" />
            </button>
          </div>
        )}
      </div>

      {/* ── Add/Edit Employee Modal ────────────────────────── */}
      {showModal && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 2000 }}>
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className={`bi ${editId ? 'bi-pencil-square' : 'bi-person-plus-fill'} me-2`} />
                  {editId ? 'Edit Employee' : 'Add New Employee'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    {/* Personal Info */}
                    <div className="col-12">
                      <h6 className="text-primary fw-bold border-bottom pb-2">Personal Information</h6>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">First Name *</label>
                      <input name="firstName" className="form-control" value={form.firstName}
                        onChange={handleFormChange} required />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Last Name *</label>
                      <input name="lastName" className="form-control" value={form.lastName}
                        onChange={handleFormChange} required />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Gender</label>
                      <select name="gender" className="form-select" value={form.gender} onChange={handleFormChange}>
                        <option value="">Select Gender</option>
                        <option>Male</option><option>Female</option><option>Other</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Email Address *</label>
                      <input name="email" type="email" className="form-control" value={form.email}
                        onChange={handleFormChange} required />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">
                        {editId ? 'New Password (leave blank to keep)' : 'Password *'}
                      </label>
                      <input name="password" type="password" className="form-control" value={form.password}
                        onChange={handleFormChange} required={!editId} minLength={6} />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Phone</label>
                      <input name="phone" className="form-control" value={form.phone} onChange={handleFormChange} />
                    </div>

                    {/* Job Info */}
                    <div className="col-12 mt-2">
                      <h6 className="text-primary fw-bold border-bottom pb-2">Job Information</h6>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Department *</label>
                      <select name="department" className="form-select" value={form.department}
                        onChange={handleFormChange} required>
                        <option value="">Select Department</option>
                        {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Designation *</label>
                      <input name="designation" className="form-control" value={form.designation}
                        onChange={handleFormChange} required />
                    </div>
                    <div className="col-md-2">
                      <label className="form-label">Employment Type</label>
                      <select name="employmentType" className="form-select" value={form.employmentType}
                        onChange={handleFormChange}>
                        {EMPLOYMENT_TYPES.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="col-md-2">
                      <label className="form-label">Status</label>
                      <select name="status" className="form-select" value={form.status} onChange={handleFormChange}>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="on-leave">On Leave</option>
                      </select>
                    </div>

                    {/* Salary Structure */}
                    <div className="col-12 mt-2">
                      <h6 className="text-primary fw-bold border-bottom pb-2">Salary Structure (Monthly ₹)</h6>
                    </div>
                    {[
                      { key: 'basicPay', label: 'Basic Pay *', required: true },
                      { key: 'hra', label: 'HRA (auto if 0)' },
                      { key: 'ta', label: 'Travel Allowance' },
                      { key: 'da', label: 'Dearness Allowance' },
                      { key: 'medicalAllowance', label: 'Medical Allowance' },
                      { key: 'pfDeduction', label: 'PF % (of basic)' },
                    ].map(({ key, label, required }) => (
                      <div className="col-md-2" key={key}>
                        <label className="form-label">{label}</label>
                        <input
                          name={`salary.${key}`}
                          type="number"
                          className="form-control"
                          value={form.salaryStructure[key]}
                          onChange={handleFormChange}
                          required={required}
                          min="0"
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : 'Save Employee'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ──────────────────────────── */}
      {deleteId && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 2000 }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-danger">
                  <i className="bi bi-exclamation-triangle me-2" />Confirm Delete
                </h5>
                <button type="button" className="btn-close" onClick={() => setDeleteId(null)} />
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete this employee? This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
                <button className="btn btn-danger" onClick={handleDelete}>
                  <i className="bi bi-trash me-1" /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeesPage;
