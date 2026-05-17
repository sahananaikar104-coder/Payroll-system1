// ============================================================
// models/User.js - User Schema (Admin & Employee)
// ============================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // ─── Personal Info ─────────────────────────────────────
    employeeId: {
      type: String,
      unique: true,
      // Auto-generated in pre-save hook
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // Don't return password in queries by default
    },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    profilePicture: { type: String, default: '' },

    // ─── Job Info ──────────────────────────────────────────
    role: {
      type: String,
      enum: ['admin', 'employee'],
      default: 'employee',
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: ['Engineering', 'HR', 'Finance', 'Marketing', 'Operations', 'Sales', 'Design', 'Management'],
    },
    designation: { type: String, required: [true, 'Designation is required'] },
    joiningDate: { type: Date, default: Date.now },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Intern'],
      default: 'Full-time',
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'on-leave'],
      default: 'active',
    },

    // ─── Salary Structure ──────────────────────────────────
    salaryStructure: {
      basicPay: { type: Number, required: true, default: 0 },
      hra: { type: Number, default: 0 },           // House Rent Allowance
      ta: { type: Number, default: 0 },            // Travel Allowance
      da: { type: Number, default: 0 },            // Dearness Allowance
      medicalAllowance: { type: Number, default: 0 },
      otherAllowances: { type: Number, default: 0 },
      pfDeduction: { type: Number, default: 12 },  // % of basic (default 12%)
      taxDeduction: { type: Number, default: 0 },  // Monthly tax amount
      otherDeductions: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// ─── Pre-save: Hash Password & Generate Employee ID ────────────
userSchema.pre('save', async function (next) {
  // Only hash password if it was modified
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }

  // Auto-generate employeeId for new employees
  if (this.isNew && !this.employeeId) {
    const count = await mongoose.model('User').countDocuments();
    this.employeeId = `EMP${String(count + 1).padStart(4, '0')}`;
  }

  next();
});

// ─── Instance Method: Compare passwords ───────────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ─── Virtual: Full name ────────────────────────────────────────
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('User', userSchema);
