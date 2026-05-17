// routes/payrollRoutes.js
const express = require('express');
const router = express.Router();
const {
  processPayroll, getPayrolls, getMyPayslips,
  getPayroll, markAsPaid, getMonthlySummary,
} = require('../controllers/payrollController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/my-payslips', getMyPayslips);
router.get('/summary/monthly', authorize('admin'), getMonthlySummary);
router.get('/', authorize('admin'), getPayrolls);
router.post('/process', authorize('admin'), processPayroll);
router.get('/:id', getPayroll);
router.put('/:id/mark-paid', authorize('admin'), markAsPaid);

module.exports = router;
