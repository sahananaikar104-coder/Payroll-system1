// ============================================================
// models/Attendance.js - Daily Attendance Tracking Schema
// ============================================================

const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'half-day', 'leave', 'holiday'],
      required: true,
    },
    checkIn: { type: String },   // e.g. "09:15"
    checkOut: { type: String },  // e.g. "18:30"
    hoursWorked: { type: Number, default: 0 },
    overtimeHours: { type: Number, default: 0 },
    leaveType: {
      type: String,
      enum: ['casual', 'sick', 'earned', 'maternity', 'unpaid', ''],
      default: '',
    },
    remarks: { type: String },
  },
  {
    timestamps: true,
  }
);

// ─── Prevent duplicate attendance records for same employee + date
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
