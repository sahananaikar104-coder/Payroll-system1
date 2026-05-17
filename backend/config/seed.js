// ============================================================
// config/seed.js - Seed database with demo data
// Run: node config/seed.js
// ============================================================

require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');

const demoEmployees = [
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@company.com',
    password: 'Admin@1234',
    role: 'admin',
    department: 'Management',
    designation: 'System Administrator',
    salaryStructure: { basicPay: 80000, hra: 32000, ta: 8000, da: 4000 },
  },
  {
    firstName: 'Rahul',
    lastName: 'Sharma',
    email: 'rahul@company.com',
    password: 'Employee@1234',
    role: 'employee',
    department: 'Engineering',
    designation: 'Senior Software Engineer',
    phone: '9876543210',
    gender: 'Male',
    salaryStructure: { basicPay: 60000, hra: 24000, ta: 6000, da: 3000, medicalAllowance: 1500, pfDeduction: 12 },
  },
  {
    firstName: 'Priya',
    lastName: 'Mehta',
    email: 'priya@company.com',
    password: 'Employee@1234',
    role: 'employee',
    department: 'HR',
    designation: 'HR Manager',
    phone: '9876543211',
    gender: 'Female',
    salaryStructure: { basicPay: 50000, hra: 20000, ta: 5000, da: 2500, medicalAllowance: 1500 },
  },
  {
    firstName: 'Arjun',
    lastName: 'Patel',
    email: 'arjun@company.com',
    password: 'Employee@1234',
    role: 'employee',
    department: 'Finance',
    designation: 'Finance Analyst',
    gender: 'Male',
    salaryStructure: { basicPay: 45000, hra: 18000, ta: 4500, da: 2250 },
  },
  {
    firstName: 'Sneha',
    lastName: 'Reddy',
    email: 'sneha@company.com',
    password: 'Employee@1234',
    role: 'employee',
    department: 'Design',
    designation: 'UI/UX Designer',
    gender: 'Female',
    salaryStructure: { basicPay: 40000, hra: 16000, ta: 4000 },
  },
  {
    firstName: 'Vikram',
    lastName: 'Singh',
    email: 'vikram@company.com',
    password: 'Employee@1234',
    role: 'employee',
    department: 'Sales',
    designation: 'Sales Executive',
    gender: 'Male',
    salaryStructure: { basicPay: 35000, hra: 14000, ta: 3500 },
  },
];

async function seedDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/payroll_db');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    console.log('🗑️  Cleared existing users');

    // Create users
    for (const emp of demoEmployees) {
      await User.create(emp);
      console.log(`✅ Created: ${emp.firstName} ${emp.lastName} (${emp.role})`);
    }

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Admin:    admin@company.com    / Admin@1234');
    console.log('   Employee: rahul@company.com    / Employee@1234');
    console.log('   Employee: priya@company.com    / Employee@1234');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seedDB();
