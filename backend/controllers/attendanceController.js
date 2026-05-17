// ============================================================
// controllers/attendanceController.js - Attendance Management
// ============================================================

const Attendance = require('../models/Attendance');
const User = require('../models/User');

// ─── @route   POST /api/attendance
// ─── @desc    Mark attendance for an employee
// ─── @access  Admin
const markAttendance = async (req, res) => {
  const { employeeId, date, status, checkIn, checkOut, remarks, leaveType } = req.body;

  if (!employeeId || !date || !status) {
    return res.status(400).json({
      success: false,
      message: 'Employee ID, date, and status are required',
    });
  }

  try {
    // Calculate hours worked
    let hoursWorked = 0;
    if (checkIn && checkOut) {
      const [inH, inM] = checkIn.split(':').map(Number);
      const [outH, outM] = checkOut.split(':').map(Number);
      hoursWorked = (outH + outM / 60) - (inH + inM / 60);
      hoursWorked = Math.max(0, Math.round(hoursWorked * 10) / 10);
    }

    const overtimeHours = Math.max(0, hoursWorked - 9);

    const attendance = await Attendance.findOneAndUpdate(
      { employee: employeeId, date: new Date(date) },
      {
        employee: employeeId,
        date: new Date(date),
        status,
        checkIn,
        checkOut,
        hoursWorked,
        overtimeHours,
        remarks,
        leaveType: leaveType || '',
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, message: 'Attendance marked', attendance });
  } catch (err) {
    console.error('Mark attendance error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   GET /api/attendance
// ─── @desc    Get attendance records with filters
// ─── @access  Admin
const getAttendance = async (req, res) => {
  try {
    const { employeeId, month, year, page = 1, limit = 50 } = req.query;

    const filter = {};
    if (employeeId) filter.employee = employeeId;

    if (month && year) {
      filter.date = {
        $gte: new Date(year, month - 1, 1),
        $lte: new Date(year, month, 0),
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Attendance.countDocuments(filter);

    const records = await Attendance.find(filter)
      .populate('employee', 'firstName lastName employeeId department')
      .sort('-date')
      .skip(skip)
      .limit(parseInt(limit));

    res.json({ success: true, total, records });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   GET /api/attendance/my-attendance
// ─── @desc    Get logged-in employee's attendance
// ─── @access  Employee
const getMyAttendance = async (req, res) => {
  try {
    const { month, year } = req.query;

    const filter = { employee: req.user._id };

    if (month && year) {
      filter.date = {
        $gte: new Date(year, month - 1, 1),
        $lte: new Date(year, month, 0),
      };
    }

    const records = await Attendance.find(filter).sort('-date');

    // Summary
    const summary = {
      present: records.filter((r) => r.status === 'present').length,
      absent: records.filter((r) => r.status === 'absent').length,
      leave: records.filter((r) => r.status === 'leave').length,
      halfDay: records.filter((r) => r.status === 'half-day').length,
    };

    res.json({ success: true, records, summary });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   GET /api/attendance/summary/:employeeId
// ─── @desc    Monthly attendance summary for an employee
// ─── @access  Admin or own employee
const getAttendanceSummary = async (req, res) => {
  try {
    const { month, year } = req.query;
    const { employeeId } = req.params;

    const filter = {
      employee: employeeId,
      date: {
        $gte: new Date(year, month - 1, 1),
        $lte: new Date(year, month, 0),
      },
    };

    const records = await Attendance.find(filter);

    const summary = {
      totalDays: records.length,
      present: records.filter((r) => r.status === 'present').length,
      absent: records.filter((r) => r.status === 'absent').length,
      leave: records.filter((r) => r.status === 'leave').length,
      halfDay: records.filter((r) => r.status === 'half-day').length,
      totalHours: records.reduce((sum, r) => sum + (r.hoursWorked || 0), 0),
      overtimeHours: records.reduce((sum, r) => sum + (r.overtimeHours || 0), 0),
    };

    res.json({ success: true, summary, records });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   POST /api/attendance/bulk
// ─── @desc    Bulk generate mock attendance (for demo/testing)
// ─── @access  Admin
const generateMockAttendance = async (req, res) => {
  const { month, year } = req.body;

  try {
    const employees = await User.find({ role: 'employee', status: 'active' });
    const daysInMonth = new Date(year, month, 0).getDate();
    let created = 0;

    for (const emp of employees) {
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month - 1, day);
        const dayOfWeek = date.getDay();

        // Skip weekends
        if (dayOfWeek === 0 || dayOfWeek === 6) continue;

        // 90% chance present, 5% leave, 5% absent
        const rand = Math.random();
        let status = 'present';
        if (rand > 0.95) status = 'absent';
        else if (rand > 0.90) status = 'leave';

        try {
          await Attendance.findOneAndUpdate(
            { employee: emp._id, date },
            {
              employee: emp._id,
              date,
              status,
              checkIn: status === 'present' ? '09:00' : undefined,
              checkOut: status === 'present' ? '18:00' : undefined,
              hoursWorked: status === 'present' ? 9 : 0,
            },
            { upsert: true }
          );
          created++;
        } catch (e) { /* Skip duplicates */ }
      }
    }

    res.json({
      success: true,
      message: `Mock attendance generated: ${created} records for ${employees.length} employees`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  markAttendance,
  getAttendance,
  getMyAttendance,
  getAttendanceSummary,
  generateMockAttendance,
};
