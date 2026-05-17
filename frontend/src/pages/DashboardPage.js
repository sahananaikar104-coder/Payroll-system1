// ============================================================
// pages/DashboardPage.js - Admin Analytics Dashboard
// ============================================================

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  ArcElement, Tooltip, Legend, Title,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title);

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/dashboard/stats');
      setStats(res.data.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="text-center py-5">
      <div className="spinner-border text-primary" />
      <p className="mt-2 text-muted">Loading dashboard...</p>
    </div>
  );

  const employees = stats?.employees || {};
  const payroll   = stats?.payroll || {};
  const attendance = stats?.attendance || {};

  // ── Salary trend chart data ────────────────────────────────
  const salaryChartData = {
    labels: stats?.salaryTrends?.map(
      (t) => `${MONTH_NAMES[t._id.month - 1]} ${t._id.year}`
    ) || [],
    datasets: [
      {
        label: 'Gross Salary (₹)',
        data: stats?.salaryTrends?.map((t) => t.totalGross) || [],
        backgroundColor: 'rgba(37,99,235,0.7)',
        borderRadius: 6,
      },
      {
        label: 'Net Salary (₹)',
        data: stats?.salaryTrends?.map((t) => t.totalNet) || [],
        backgroundColor: 'rgba(5,150,105,0.7)',
        borderRadius: 6,
      },
    ],
  };

  // ── Department distribution doughnut ───────────────────────
  const deptColors = ['#2563eb','#7c3aed','#059669','#d97706','#dc2626','#0891b2','#db2777','#65a30d'];
  const deptChartData = {
    labels: stats?.departmentStats?.map((d) => d._id) || [],
    datasets: [{
      data: stats?.departmentStats?.map((d) => d.count) || [],
      backgroundColor: deptColors,
      borderWidth: 0,
    }],
  };

  const formatCurrency = (n) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

  return (
    <div>
      {/* Page Header */}
      <div className="mb-4">
        <h4 className="fw-bold mb-1">Dashboard Overview</h4>
        <p className="text-muted mb-0" style={{ fontSize: '0.875rem' }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* ── Stat Cards Row ───────────────────────────────────── */}
      <div className="row g-3 mb-4">
        <div className="col-md-3 col-sm-6">
          <div className="stat-card">
            <div className="icon-wrap" style={{ background: '#dbeafe' }}>
              <i className="bi bi-people-fill" style={{ color: '#2563eb' }} />
            </div>
            <div className="stat-value">{employees.total || 0}</div>
            <div className="stat-label">Total Employees</div>
            <div className="mt-2" style={{ fontSize: '0.75rem', color: '#059669' }}>
              <i className="bi bi-circle-fill me-1" style={{ fontSize: '0.5rem' }} />
              {employees.active || 0} Active
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="stat-card">
            <div className="icon-wrap" style={{ background: '#d1fae5' }}>
              <i className="bi bi-cash-coin" style={{ color: '#059669' }} />
            </div>
            <div className="stat-value" style={{ fontSize: '1.4rem' }}>
              {formatCurrency(payroll.totalNet)}
            </div>
            <div className="stat-label">Net Payroll This Month</div>
            <div className="mt-2" style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Gross: {formatCurrency(payroll.totalGross)}
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="stat-card">
            <div className="icon-wrap" style={{ background: '#fef3c7' }}>
              <i className="bi bi-calendar2-check" style={{ color: '#d97706' }} />
            </div>
            <div className="stat-value">{attendance.attendanceRate || 0}%</div>
            <div className="stat-label">Today's Attendance Rate</div>
            <div className="mt-2" style={{ fontSize: '0.75rem', color: '#64748b' }}>
              {attendance.todayPresent || 0} Present / {attendance.todayAbsent || 0} Absent
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="stat-card">
            <div className="icon-wrap" style={{ background: '#ede9fe' }}>
              <i className="bi bi-receipt-cutoff" style={{ color: '#7c3aed' }} />
            </div>
            <div className="stat-value">{payroll.count || 0}</div>
            <div className="stat-label">Payslips Processed</div>
            <div className="mt-2" style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Deductions: {formatCurrency(payroll.totalDeductions)}
            </div>
          </div>
        </div>
      </div>

      {/* ── Charts Row ──────────────────────────────────────── */}
      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <div className="content-card">
            <div className="content-card-header">
              <h6 className="mb-0 fw-bold">Salary Expense Trends</h6>
              <span className="badge bg-light text-muted">Last 6 months</span>
            </div>
            <div className="content-card-body">
              <Bar
                data={salaryChartData}
                options={{
                  responsive: true,
                  plugins: { legend: { position: 'top' } },
                  scales: {
                    y: {
                      ticks: {
                        callback: (v) => '₹' + (v / 1000).toFixed(0) + 'K',
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="content-card h-100">
            <div className="content-card-header">
              <h6 className="mb-0 fw-bold">By Department</h6>
            </div>
            <div className="content-card-body">
              {stats?.departmentStats?.length > 0 ? (
                <Doughnut
                  data={deptChartData}
                  options={{
                    responsive: true,
                    plugins: { legend: { position: 'bottom' } },
                    cutout: '60%',
                  }}
                />
              ) : (
                <p className="text-muted text-center">No data yet</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Recent Hires ──────────────────────────────────── */}
      <div className="content-card">
        <div className="content-card-header">
          <h6 className="mb-0 fw-bold">Recent New Hires</h6>
          <span className="badge bg-light text-muted">Last 30 days</span>
        </div>
        <div className="table-container">
          {stats?.recentHires?.length > 0 ? (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentHires.map((emp) => {
                  const initials = `${emp.firstName?.[0]}${emp.lastName?.[0]}`.toUpperCase();
                  const colors = ['#2563eb','#7c3aed','#059669','#d97706'];
                  const bg = colors[emp.firstName?.charCodeAt(0) % colors.length];
                  return (
                    <tr key={emp._id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="avatar" style={{ background: bg }}>{initials}</div>
                          <strong>{emp.firstName} {emp.lastName}</strong>
                        </div>
                      </td>
                      <td>{emp.department}</td>
                      <td>{emp.designation}</td>
                      <td>{new Date(emp.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-4 text-muted">
              <i className="bi bi-person-plus fs-2 d-block mb-2" />
              No new hires in the last 30 days
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
