// ============================================================
// controllers/employeeController.js - Employee CRUD Operations
// ============================================================

const { validationResult } = require('express-validator');
const User = require('../models/User');

// ─── @route   GET /api/employees
// ─── @desc    Get all employees with search & filter
// ─── @access  Admin only
const getEmployees = async (req, res) => {
  try {
    const {
      search = '',
      department,
      status,
      role,
      page = 1,
      limit = 10,
      sort = '-createdAt',
    } = req.query;

    // Build filter query
    const filter = {};

    // Text search on name or employeeId
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (department) filter.department = department;
    if (status) filter.status = status;
    if (role) filter.role = role;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(filter);

    const employees = await User.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-password');

    res.json({
      success: true,
      count: employees.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      employees,
    });
  } catch (err) {
    console.error('Get employees error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   GET /api/employees/:id
// ─── @desc    Get single employee by ID
// ─── @access  Admin or own employee
const getEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id).select('-password');

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // Non-admin employees can only view their own profile
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, employee });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   POST /api/employees
// ─── @desc    Create new employee
// ─── @access  Admin only
const createEmployee = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    // Check if email already exists
    const existing = await User.findOne({ email: req.body.email });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An employee with this email already exists',
      });
    }

    const employee = await User.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      employee: {
        ...employee.toObject(),
        password: undefined, // Never return password
      },
    });
  } catch (err) {
    console.error('Create employee error:', err);
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Duplicate field value' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   PUT /api/employees/:id
// ─── @desc    Update employee details
// ─── @access  Admin only
const updateEmployee = async (req, res) => {
  try {
    // Prevent role escalation by non-admins
    if (req.user.role !== 'admin') {
      delete req.body.role;
    }

    // Never allow password update via this route
    delete req.body.password;

    const employee = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.json({ success: true, message: 'Employee updated successfully', employee });
  } catch (err) {
    console.error('Update employee error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   DELETE /api/employees/:id
// ─── @desc    Delete (or deactivate) an employee
// ─── @access  Admin only
const deleteEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // Prevent deleting the last admin
    if (employee.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete the last admin account',
        });
      }
    }

    await employee.deleteOne();
    res.json({ success: true, message: 'Employee deleted successfully' });
  } catch (err) {
    console.error('Delete employee error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── @route   GET /api/employees/stats/summary
// ─── @desc    Get employee statistics for dashboard
// ─── @access  Admin only
const getEmployeeStats = async (req, res) => {
  try {
    const [total, active, onLeave, departmentStats] = await Promise.all([
      User.countDocuments({ role: 'employee' }),
      User.countDocuments({ role: 'employee', status: 'active' }),
      User.countDocuments({ role: 'employee', status: 'on-leave' }),
      User.aggregate([
        { $match: { role: 'employee' } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      stats: { total, active, onLeave, inactive: total - active - onLeave, departmentStats },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
};
