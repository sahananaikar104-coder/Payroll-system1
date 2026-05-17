// ============================================================
// models/Payroll.js - Monthly Payroll Record Schema
// ============================================================

const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },

    // ─── Attendance Summary ────────────────────────────────
    workingDays: { type: Number, default: 26 },   // Total working days in month
    presentDays: { type: Number, default: 26 },   // Days employee was present
    absentDays: { type: Number, default: 0 },
    leaveDays: { type: Number, default: 0 },

    // ─── Earnings ─────────────────────────────────────────
    earnings: {
      basicPay: { type: Number, required: true },
      hra: { type: Number, default: 0 },
      ta: { type: Number, default: 0 },
      da: { type: Number, default: 0 },
      medicalAllowance: { type: Number, default: 0 },
      otherAllowances: { type: Number, default: 0 },
      overtimePay: { type: Number, default: 0 },
      bonus: { type: Number, default: 0 },
    },

    // ─── Deductions ────────────────────────────────────────
    deductions: {
      pf: { type: Number, default: 0 },           // Provident Fund
      tax: { type: Number, default: 0 },          // Income Tax (TDS)
      professionalTax: { type: Number, default: 200 }, // Fixed PT
      loanRepayment: { type: Number, default: 0 },
      otherDeductions: { type: Number, default: 0 },
      lossOfPay: { type: Number, default: 0 },    // For absent days
    },

    // ─── Summary ───────────────────────────────────────────
    grossSalary: { type: Number, required: true },   // Total earnings
    totalDeductions: { type: Number, required: true },
    netSalary: { type: Number, required: true },      // Take-home pay

    // ─── Status ────────────────────────────────────────────
    status: {
      type: String,
      enum: ['draft', 'processed', 'paid'],
      default: 'draft',
    },
    paymentDate: { type: Date },
    remarks: { type: String },
  },
  {
    timestamps: true,
  }
);

// ─── Compound index to prevent duplicate payroll for same employee/month/year
payrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Payroll', payrollSchema);
