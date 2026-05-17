// routes/attendanceRoutes.js
const express = require('express');
const router = express.Router();
const {
  markAttendance, getAttendance, getMyAttendance,
  getAttendanceSummary, generateMockAttendance,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/my-attendance', getMyAttendance);
router.get('/', authorize('admin'), getAttendance);
router.post('/', authorize('admin'), markAttendance);
router.post('/generate-mock', authorize('admin'), generateMockAttendance);
router.get('/summary/:employeeId', getAttendanceSummary);

module.exports = router;
