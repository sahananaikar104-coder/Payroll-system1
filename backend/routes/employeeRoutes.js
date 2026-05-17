// routes/employeeRoutes.js
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getEmployees, getEmployee, createEmployee,
  updateEmployee, deleteEmployee, getEmployeeStats,
} = require('../controllers/employeeController');
const { protect, authorize } = require('../middleware/auth');

const empValidation = [
  body('firstName').notEmpty().withMessage('First name required'),
  body('lastName').notEmpty().withMessage('Last name required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be 6+ characters'),
  body('department').notEmpty().withMessage('Department required'),
  body('designation').notEmpty().withMessage('Designation required'),
  body('salaryStructure.basicPay').isNumeric().withMessage('Basic pay must be a number'),
];

router.use(protect); // All employee routes require authentication

router.get('/stats/summary', authorize('admin'), getEmployeeStats);
router.get('/', authorize('admin'), getEmployees);
router.post('/', authorize('admin'), empValidation, createEmployee);
router.get('/:id', getEmployee);
router.put('/:id', authorize('admin'), updateEmployee);
router.delete('/:id', authorize('admin'), deleteEmployee);

module.exports = router;
