// ============================================================
// controllers/payrollController.js - Payroll Processing Logic
// ============================================================

const Payroll = require('../models/Payroll');
const Attendance = require('../models/Attendance');
const User = require('../models/User');

// ─── Core Payroll Calculation Engine ──────────────────────────
/**
 * Calculates full payroll for an employee for a given month.
 * @param {Object} employee - Employee user document
 * @param {Number} month    - 1-12
 * @param {Number} year     - e.g. 2024
 * @param {Number} presentDays - Days present (from attendance)
 * @param {Number} workingDays - Total working days in month
 * @returns {Object} Payroll breakdown
 */
const calculatePayroll = (employee, month, year, presentDays = 26, workingDays = 26) => {
  const s = employee.salaryStructure;

  // ── Per-day salary rate ──────────────────────────────────
  const dailyRate = s.basicPay / workingDays;

  // ── Loss of Pay (LOP) for absent days ───────────────────
  const absentDays = workingDays - presentDays;
  const lossOfPay = Math.round(dailyRate * absentDays);

  // ── Earnings ─────────────────────────────────────────────
  // Basic pay adjusted for attendance
  const adjustedBasic = Math.round(s.basicPay - (dailyRate * absentDays));
  const hra = s.hra || Math.round(s.basicPay * 0.40);         // 40% of basic if not set
  const ta  = s.ta  || Math.round(s.basicPay * 0.10);         // 10% of basic
  const da  = s.da  || Math.round(s.basicPay * 0.05);         // 5% of basic
  const medical = s.medicalAllowance || 1500;
  const other   = s.otherAllowances  || 0;

  const grossSalary = adjustedBasic + hra + ta + da + medical + other;

  // ── Deductions ───────────────────────────────────────────
  // PF = 12% of basic pay (Employee contribution)
  const pf = Math.round((s.pfDeduction / 100) * s.basicPay);

  // Professional Tax (slab-based, India standard)
  let professionalTax = 200;
  if (grossSalary < 15000) professionalTax = 0;
  else if (grossSalary < 20000) professionalTax = 150;

  // Income Tax (simplified monthly TDS)
  const annualSalary = grossSalary * 12;
  let annualTax = 0;
  if (annualSalary > 1000000) annualTax = (annualSalary - 1000000) * 0.30 + 112500;
  else if (annualSalary > 500000) annualTax = (annualSalary - 500000) * 0.20 + 12500;
  else if (annualSalary > 250000) annualTax = (annualSalary - 250000) * 0.05;
  const monthlyTax = Math.round(annualTax / 12);

  const totalDeductions = pf + professionalTax + monthlyTax + lossOfPay + (s.otherDeductions || 0);
  const netSalary = grossSalary - totalDeductions;

  return {
    workingDays,
    presentDays,
    absentDays,
    leaveDays: 0,
    earnings: {
      basicPay: adjustedBasic,
      hra,
      ta,
      da,
      medicalAllowance: medical,
      otherAllowances: other,
      overtimePay: 0,
      bonus: 0,
    },
    deductions: {
      pf,
      tax: monthlyTax,
      professionalTax,
      loanRepayment: 0,
      otherDeductions: s.otherDeductions || 0,
      lossOfPay,
    },
    grossSalary,
    totalDeductions,
    netSalary: Math.max(0, netSalary), // Can't be negative
  };
};

// ─── @route   POST /api/payroll/process
// ─── @desc    Process payroll for one or all employees
// ─── @access  Admin only
const processPayroll = async (req, res) => {
  const { month, year, employeeId } = req.body;

  if (!month || !year) {
    return res.status(400).json({ success: false, message: 'Month and year are required' });
  }

  try {
    // Get employees to process
    const filter = { role: 'employee', status: 'active' };
    if (employeeId) filter._id = employeeId;

    const employees = await User.find(filter);

    if (employees.length === 0) {
      return res.status(404).json({ success: false, message: 'No active employees found' });
    }

    const results = [];

    for (const emp of employees) {
      // Get attendance summary for this employee for the month
      const startDate = new Date(year, month - 1, 1);
      const endDate   = new Date(year, month, 0); // Last day of month

      const attendance = await Attendance.find({
        employee: emp._id,
        date: { $gte: startDate, $lte: endDate },
      });

      // Count present days
      const presentDays = attendance.filter(
        (a) => a.status === 'present' || a.status === 'half-day'
      ).reduce((sum, a) => sum + (a.status === 'half-day' ? 0.5 : 1), 0);

      const workingDays = 26; // Standard working days per month

      // Calculate payroll
      const payrollData = calculatePayroll(emp, month, year, presentDays || workingDays, workingDays);

      // Upsert payroll record (update if exists, create if not)
      const payroll = await Payroll.findOneAndUpdate(
        { employee: emp._id, month, year },
        {
          employee: emp._id,
          month,
          year,
          ...payrollData,
          status: 'processed',
        },
        { upsert: true, new: true }
      ).populate('employee', 'firstName lastName employeeId department designation');

      results.push(payroll);
    }

    res.json({
      success: true,
      message: `Payroll processed for ${results.length} employee(s)`,
      payrolls: results,
    });
  } catch (err) {
    console.error('Process payroll error:', err);
    res.status(500).json({ success: false, message: 'Server error during payroll processing' });
  }
};

// ─── @route   GET /api/payroll
// ─── @desc    Get all payroll records with filters
// ─── @access  Admin only
const getPayrolls = async (req, res) => {
  try {
    const { month, year, status, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (month) filter.month = parseInt(month);
    if (year)  filter.year  = parseInt(year);
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Payroll.countDocuments(filter);

    const payrolls = await Payroll.find(filter)
      .populate('employee', 'firstName lastName employeeId department designation')
      .sort('-year -month')
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      payrolls,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   GET /api/payroll/my-payslips
// ─── @desc    Get logged-in employee's payslips
// ─── @access  Employee
const getMyPayslips = async (req, res) => {
  try {
    const payslips = await Payroll.find({ employee: req.user._id })
      .sort('-year -month')
      .populate('employee', 'firstName lastName employeeId department designation');

    res.json({ success: true, payslips });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   GET /api/payroll/:id
// ─── @desc    Get single payroll/payslip details
// ─── @access  Admin or own employee
const getPayroll = async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id)
      .populate('employee', 'firstName lastName employeeId department designation email phone joiningDate');

    if (!payroll) {
      return res.status(404).json({ success: false, message: 'Payroll record not found' });
    }

    // Non-admin can only see their own payslip
    if (req.user.role !== 'admin' &&
        payroll.employee._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, payroll });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   PUT /api/payroll/:id/mark-paid
// ─── @desc    Mark payroll as paid
// ─── @access  Admin only
const markAsPaid = async (req, res) => {
  try {
    const payroll = await Payroll.findByIdAndUpdate(
      req.params.id,
      { status: 'paid', paymentDate: new Date() },
      { new: true }
    );

    if (!payroll) {
      return res.status(404).json({ success: false, message: 'Payroll record not found' });
    }

    res.json({ success: true, message: 'Marked as paid', payroll });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   GET /api/payroll/summary/monthly
// ─── @desc    Monthly payroll expense summary for dashboard
// ─── @access  Admin only
const getMonthlySummary = async (req, res) => {
  try {
    const summary = await Payroll.aggregate([
      {
        $group: {
          _id: { month: '$month', year: '$year' },
          totalGross: { $sum: '$grossSalary' },
          totalNet: { $sum: '$netSalary' },
          totalDeductions: { $sum: '$totalDeductions' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);

    res.json({ success: true, summary });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  processPayroll,
  getPayrolls,
  getMyPayslips,
  getPayroll,
  markAsPaid,
  getMonthlySummary,
};
