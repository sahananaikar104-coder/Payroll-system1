// ============================================================
// routes/authRoutes.js - Authentication Routes
// ============================================================

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { login, getMe, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Validation rules for login
const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

router.post('/login', loginValidation, login);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);

module.exports = router;
