// ============================================================
// controllers/dashboardController.js - Analytics & Stats
// ============================================================

const User = require('../models/User');
const Payroll = require('../models/Payroll');
const Attendance = require('../models/Attendance');

// ─── @route   GET /api/dashboard/stats
// ─── @desc    Get all dashboard analytics
// ─── @access  Admin
const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const [
      totalEmployees,
      activeEmployees,
      onLeaveEmployees,

      // Current month payroll
      currentMonthPayroll,

      // Department distribution
      departmentStats,

      // Salary trends (last 6 months)
      salaryTrends,

      // Today's attendance
      todayPresent,
      todayAbsent,
    ] = await Promise.all([
      User.countDocuments({ role: 'employee' }),
      User.countDocuments({ role: 'employee', status: 'active' }),
      User.countDocuments({ role: 'employee', status: 'on-leave' }),

      Payroll.aggregate([
        { $match: { month: currentMonth, year: currentYear } },
        {
          $group: {
            _id: null,
            totalGross: { $sum: '$grossSalary' },
            totalNet: { $sum: '$netSalary' },
            totalDeductions: { $sum: '$totalDeductions' },
            count: { $sum: 1 },
          },
        },
      ]),

      User.aggregate([
        { $match: { role: 'employee' } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      Payroll.aggregate([
        {
          $group: {
            _id: { month: '$month', year: '$year' },
            totalNet: { $sum: '$netSalary' },
            totalGross: { $sum: '$grossSalary' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 6 },
      ]),

      Attendance.countDocuments({
        date: {
          $gte: new Date(now.setHours(0, 0, 0, 0)),
          $lte: new Date(now.setHours(23, 59, 59, 999)),
        },
        status: 'present',
      }),

      Attendance.countDocuments({
        date: {
          $gte: new Date(now.setHours(0, 0, 0, 0)),
          $lte: new Date(now.setHours(23, 59, 59, 999)),
        },
        status: 'absent',
      }),
    ]);

    // Recent new hires (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentHires = await User.find({
      role: 'employee',
      createdAt: { $gte: thirtyDaysAgo },
    })
      .select('firstName lastName department designation createdAt')
      .sort('-createdAt')
      .limit(5);

    res.json({
      success: true,
      data: {
        employees: {
          total: totalEmployees,
          active: activeEmployees,
          onLeave: onLeaveEmployees,
          inactive: totalEmployees - activeEmployees - onLeaveEmployees,
        },
        payroll: currentMonthPayroll[0] || {
          totalGross: 0,
          totalNet: 0,
          totalDeductions: 0,
          count: 0,
        },
        attendance: {
          todayPresent,
          todayAbsent,
          attendanceRate: totalEmployees > 0
            ? Math.round((todayPresent / totalEmployees) * 100)
            : 0,
        },
        departmentStats,
        salaryTrends,
        recentHires,
      },
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getDashboardStats };
