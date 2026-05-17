// ============================================================
// pages/PayslipPage.js - Detailed Payslip View with Print
// ============================================================

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const MONTHS = ['','January','February','March','April','May','June',
  'July','August','September','October','November','December'];

const PayslipPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [payroll, setPayroll] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayslip();
  }, [id]);

  const fetchPayslip = async () => {
    try {
      const res = await axios.get(`/payroll/${id}`);
      setPayroll(res.data.payroll);
    } catch (err) {
      toast.error('Failed to load payslip');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => window.print();

  if (loading) return (
    <div className="text-center py-5">
      <div className="spinner-border text-primary" />
    </div>
  );

  if (!payroll) return null;

  const emp = payroll.employee;
  const earn = payroll.earnings;
  const ded = payroll.deductions;

  const fmt = (n) => new Intl.NumberFormat('en-IN').format(n || 0);
  const fmtCur = (n) => `₹${fmt(n)}`;

  const earningsRows = [
    { label: 'Basic Pay', amount: earn.basicPay },
    { label: 'House Rent Allowance (HRA)', amount: earn.hra },
    { label: 'Travel Allowance (TA)', amount: earn.ta },
    { label: 'Dearness Allowance (DA)', amount: earn.da },
    { label: 'Medical Allowance', amount: earn.medicalAllowance },
    { label: 'Other Allowances', amount: earn.otherAllowances },
    { label: 'Overtime Pay', amount: earn.overtimePay },
    { label: 'Bonus', amount: earn.bonus },
  ].filter((r) => r.amount > 0);

  const deductionsRows = [
    { label: 'Provident Fund (PF)', amount: ded.pf },
    { label: 'Income Tax (TDS)', amount: ded.tax },
    { label: 'Professional Tax', amount: ded.professionalTax },
    { label: 'Loan Repayment', amount: ded.loanRepayment },
    { label: 'Loss of Pay', amount: ded.lossOfPay },
    { label: 'Other Deductions', amount: ded.otherDeductions },
  ].filter((r) => r.amount > 0);

  return (
    <div>
      {/* Action Buttons - Hidden on print */}
      <div className="d-flex justify-content-between align-items-center mb-4 no-print">
        <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left me-2" />Back
        </button>
        <button className="btn btn-primary" onClick={handlePrint}>
          <i className="bi bi-printer me-2" />Print Payslip
        </button>
      </div>

      {/* ── Payslip Document ─────────────────────────────── */}
      <div className="payslip-container" style={{
        maxWidth: 800,
        margin: '0 auto',
        background: '#fff',
        borderRadius: 12,
        boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
          padding: '32px 40px',
          color: '#fff',
        }}>
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <div className="d-flex align-items-center gap-3 mb-2">
                <div style={{
                  width: 44, height: 44,
                  background: 'rgba(255,255,255,0.2)',
                  borderRadius: 10,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: '1.2rem',
                }}>P</div>
                <div>
                  <h5 style={{ fontWeight: 800, margin: 0 }}>PayrollPro Systems</h5>
                  <small style={{ opacity: 0.7 }}>payroll@company.com</small>
                </div>
              </div>
            </div>
            <div className="text-end">
              <h4 style={{ fontWeight: 800, margin: 0, fontSize: '1.3rem' }}>PAYSLIP</h4>
              <p style={{ opacity: 0.8, margin: '4px 0 0', fontSize: '0.875rem' }}>
                {MONTHS[payroll.month]} {payroll.year}
              </p>
              <span style={{
                background: payroll.status === 'paid' ? '#059669' : '#d97706',
                padding: '3px 10px',
                borderRadius: 20,
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
              }}>
                {payroll.status}
              </span>
            </div>
          </div>
        </div>

        <div style={{ padding: '32px 40px' }}>
          {/* Employee Info */}
          <div className="row mb-4 p-3" style={{ background: '#f8fafc', borderRadius: 10 }}>
            <div className="col-md-6">
              <table style={{ width: '100%', fontSize: '0.875rem' }}>
                <tbody>
                  {[
                    ['Employee Name', `${emp.firstName} ${emp.lastName}`],
                    ['Employee ID', emp.employeeId],
                    ['Designation', emp.designation],
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <td style={{ color: '#64748b', paddingBottom: 6, width: '45%' }}>{k}</td>
                      <td style={{ fontWeight: 600 }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="col-md-6">
              <table style={{ width: '100%', fontSize: '0.875rem' }}>
                <tbody>
                  {[
                    ['Department', emp.department],
                    ['Working Days', payroll.workingDays],
                    ['Present Days', payroll.presentDays],
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <td style={{ color: '#64748b', paddingBottom: 6, width: '45%' }}>{k}</td>
                      <td style={{ fontWeight: 600 }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Earnings & Deductions */}
          <div className="row mb-4">
            <div className="col-md-6">
              <h6 style={{ fontWeight: 700, color: '#059669', borderBottom: '2px solid #d1fae5', paddingBottom: 8 }}>
                <i className="bi bi-arrow-up-circle-fill me-2" />EARNINGS
              </h6>
              <table style={{ width: '100%', fontSize: '0.875rem' }}>
                <tbody>
                  {earningsRows.map((row) => (
                    <tr key={row.label}>
                      <td style={{ paddingBottom: 8, color: '#374151' }}>{row.label}</td>
                      <td style={{ textAlign: 'right', fontWeight: 500 }}>{fmtCur(row.amount)}</td>
                    </tr>
                  ))}
                  <tr style={{ borderTop: '2px solid #e2e8f0' }}>
                    <td style={{ paddingTop: 10, fontWeight: 700, color: '#059669' }}>Gross Salary</td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: '#059669', paddingTop: 10 }}>
                      {fmtCur(payroll.grossSalary)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="col-md-6">
              <h6 style={{ fontWeight: 700, color: '#dc2626', borderBottom: '2px solid #fee2e2', paddingBottom: 8 }}>
                <i className="bi bi-arrow-down-circle-fill me-2" />DEDUCTIONS
              </h6>
              <table style={{ width: '100%', fontSize: '0.875rem' }}>
                <tbody>
                  {deductionsRows.map((row) => (
                    <tr key={row.label}>
                      <td style={{ paddingBottom: 8, color: '#374151' }}>{row.label}</td>
                      <td style={{ textAlign: 'right', fontWeight: 500 }}>{fmtCur(row.amount)}</td>
                    </tr>
                  ))}
                  <tr style={{ borderTop: '2px solid #e2e8f0' }}>
                    <td style={{ paddingTop: 10, fontWeight: 700, color: '#dc2626' }}>Total Deductions</td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: '#dc2626', paddingTop: 10 }}>
                      {fmtCur(payroll.totalDeductions)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Net Pay Banner */}
          <div style={{
            background: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
            borderRadius: 12,
            padding: '24px 32px',
            color: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <p style={{ margin: 0, opacity: 0.7, fontSize: '0.875rem' }}>NET PAY (TAKE HOME)</p>
              <h2 style={{ margin: 0, fontWeight: 800, fontSize: '2rem' }}>
                {fmtCur(payroll.netSalary)}
              </h2>
            </div>
            <div className="text-end">
              {payroll.paymentDate && (
                <div style={{ opacity: 0.8, fontSize: '0.875rem' }}>
                  <i className="bi bi-check-circle-fill me-1" />
                  Paid on {new Date(payroll.paymentDate).toLocaleDateString('en-IN')}
                </div>
              )}
            </div>
          </div>

          {/* Footer note */}
          <p style={{
            fontSize: '0.75rem',
            color: '#94a3b8',
            textAlign: 'center',
            marginTop: 24,
            marginBottom: 0,
          }}>
            This is a computer-generated payslip and does not require a signature.
            For queries, contact HR at hr@company.com
          </p>
        </div>
      </div>
    </div>
  );
};

export default PayslipPage;
