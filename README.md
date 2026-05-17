# 🏢 PayrollPro — Employee Payroll Management System

A complete, production-ready web application for managing employee payroll, attendance, and HR operations. Built with the MERN stack (MongoDB, Express, React, Node.js).

---

## 📋 Table of Contents

1. [System Architecture](#system-architecture)
2. [Folder Structure](#folder-structure)
3. [Database Schema](#database-schema)
4. [API Reference](#api-reference)
5. [Frontend Components](#frontend-components)
6. [Setup Guide](#setup-guide)
7. [Demo Credentials](#demo-credentials)
8. [Bonus: AI Feature Suggestion](#bonus-ai-feature)

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT BROWSER                       │
│              React.js + Bootstrap (Port 3000)            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐  │
│  │Dashboard │  │Employees │  │ Payroll  │  │Attend. │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘  │
│                    AuthContext (JWT)                      │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP/REST (Axios)
                       │ Bearer Token Auth
┌──────────────────────▼──────────────────────────────────┐
│                   EXPRESS.JS API                         │
│                Node.js Server (Port 5000)                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐  │
│  │  /auth   │  │/employees│  │/payroll  │  │/attend.│  │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘  │
│           JWT Middleware │ Role-Based Access             │
└──────────────────────┬──────────────────────────────────┘
                       │ Mongoose ODM
┌──────────────────────▼──────────────────────────────────┐
│                    MONGODB DATABASE                       │
│   ┌──────────┐   ┌──────────┐   ┌──────────────────┐   │
│   │  users   │   │ payrolls │   │   attendances    │   │
│   └──────────┘   └──────────┘   └──────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Data Flow
1. User logs in → Express validates credentials → Returns JWT token
2. React stores token in localStorage → Sends with every API request
3. Express middleware verifies JWT → Checks role permissions
4. Controller queries MongoDB → Returns JSON response
5. React updates UI state → Re-renders components

---

## 📁 Folder Structure

```
payroll-system/
│
├── backend/                        # Node.js + Express API
│   ├── config/
│   │   └── seed.js                 # Database seeder script
│   ├── controllers/
│   │   ├── authController.js       # Login, profile, password
│   │   ├── employeeController.js   # CRUD operations
│   │   ├── payrollController.js    # Payroll processing engine
│   │   ├── attendanceController.js # Attendance tracking
│   │   └── dashboardController.js  # Analytics aggregations
│   ├── middleware/
│   │   └── auth.js                 # JWT protect + authorize
│   ├── models/
│   │   ├── User.js                 # Employee/Admin schema
│   │   ├── Payroll.js              # Monthly payroll record
│   │   └── Attendance.js           # Daily attendance record
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── employeeRoutes.js
│   │   ├── payrollRoutes.js
│   │   ├── attendanceRoutes.js
│   │   └── dashboardRoutes.js
│   ├── .env.example                # Environment template
│   ├── package.json
│   └── server.js                   # App entry point
│
├── frontend/                       # React.js App
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── shared/
│   │   │       └── Layout.js       # Sidebar + topbar wrapper
│   │   ├── context/
│   │   │   └── AuthContext.js      # Global auth state
│   │   ├── pages/
│   │   │   ├── LoginPage.js        # Authentication UI
│   │   │   ├── DashboardPage.js    # Admin analytics
│   │   │   ├── EmployeesPage.js    # Employee CRUD
│   │   │   ├── PayrollPage.js      # Payroll management
│   │   │   ├── PayslipPage.js      # Printable payslip
│   │   │   ├── AttendancePage.js   # Attendance tracking
│   │   │   ├── MyPayslipsPage.js   # Employee payslip view
│   │   │   └── ProfilePage.js      # User profile & password
│   │   ├── App.js                  # Routes + providers
│   │   ├── index.js                # React entry point
│   │   └── index.css               # Global styles
│   └── package.json
│
└── README.md
```

---

## 🗄️ Database Schema

### Collection: `users`
```json
{
  "_id": "ObjectId",
  "employeeId": "EMP0001",          // Auto-generated
  "firstName": "Rahul",
  "lastName": "Sharma",
  "email": "rahul@company.com",
  "password": "<bcrypt hash>",      // Never returned in API
  "phone": "9876543210",
  "gender": "Male",
  "role": "employee",               // "admin" | "employee"
  "department": "Engineering",
  "designation": "Senior Software Engineer",
  "employmentType": "Full-time",
  "status": "active",               // "active" | "inactive" | "on-leave"
  "joiningDate": "2023-01-15",
  "salaryStructure": {
    "basicPay": 60000,
    "hra": 24000,                   // House Rent Allowance
    "ta": 6000,                     // Travel Allowance
    "da": 3000,                     // Dearness Allowance
    "medicalAllowance": 1500,
    "otherAllowances": 0,
    "pfDeduction": 12,              // % of basic
    "taxDeduction": 0,
    "otherDeductions": 0
  },
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

### Collection: `payrolls`
```json
{
  "_id": "ObjectId",
  "employee": "ObjectId (ref: User)",
  "month": 7,
  "year": 2024,
  "workingDays": 26,
  "presentDays": 24,
  "absentDays": 2,
  "earnings": {
    "basicPay": 55385,             // Adjusted for attendance
    "hra": 24000,
    "ta": 6000,
    "da": 3000,
    "medicalAllowance": 1500,
    "otherAllowances": 0,
    "overtimePay": 0,
    "bonus": 0
  },
  "deductions": {
    "pf": 7200,
    "tax": 2500,
    "professionalTax": 200,
    "lossOfPay": 4615,
    "loanRepayment": 0,
    "otherDeductions": 0
  },
  "grossSalary": 89885,
  "totalDeductions": 14515,
  "netSalary": 75370,
  "status": "paid",               // "draft" | "processed" | "paid"
  "paymentDate": "ISODate"
}
```

### Collection: `attendances`
```json
{
  "_id": "ObjectId",
  "employee": "ObjectId (ref: User)",
  "date": "ISODate",
  "status": "present",            // "present"|"absent"|"half-day"|"leave"|"holiday"
  "checkIn": "09:15",
  "checkOut": "18:30",
  "hoursWorked": 9.25,
  "overtimeHours": 0.25,
  "leaveType": "",                // "casual"|"sick"|"earned"|"unpaid"
  "remarks": ""
}
```

---

## 🔌 API Reference

### Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/auth/login` | Login with email + password | Public |
| GET | `/auth/me` | Get current user profile | Private |
| PUT | `/auth/change-password` | Update password | Private |

**Login Request:**
```json
POST /api/auth/login
{ "email": "admin@company.com", "password": "Admin@1234" }
```
**Login Response:**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "user": { "_id": "...", "firstName": "Admin", "role": "admin", ... }
}
```

### Employees

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/employees` | List all (search, filter, paginate) | Admin |
| POST | `/employees` | Create new employee | Admin |
| GET | `/employees/:id` | Get employee details | Admin/Own |
| PUT | `/employees/:id` | Update employee | Admin |
| DELETE | `/employees/:id` | Delete employee | Admin |
| GET | `/employees/stats/summary` | Dashboard stats | Admin |

**Query Params for GET /employees:**
```
?search=rahul&department=Engineering&status=active&page=1&limit=10
```

### Payroll

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/payroll/process` | Process payroll for month | Admin |
| GET | `/payroll` | List all payroll records | Admin |
| GET | `/payroll/my-payslips` | Employee's own payslips | Employee |
| GET | `/payroll/summary/monthly` | Expense trends | Admin |
| GET | `/payroll/:id` | Get payslip details | Admin/Own |
| PUT | `/payroll/:id/mark-paid` | Mark as paid | Admin |

**Process Payroll Request:**
```json
POST /api/payroll/process
{ "month": 7, "year": 2024 }
```

### Attendance

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/attendance` | Mark attendance | Admin |
| GET | `/attendance` | List records | Admin |
| GET | `/attendance/my-attendance` | Own attendance | Employee |
| GET | `/attendance/summary/:id` | Monthly summary | Admin/Own |
| POST | `/attendance/generate-mock` | Seed demo data | Admin |

### Dashboard

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/dashboard/stats` | Full analytics data | Admin |

---

## ⚙️ Payroll Calculation Engine

The core salary calculation logic (in `payrollController.js`):

```
GROSS SALARY = Basic Pay + HRA + TA + DA + Medical + Other Allowances

Where:
  HRA  = 40% of Basic (if not explicitly set)
  TA   = 10% of Basic (if not explicitly set)
  DA   =  5% of Basic (if not explicitly set)

DEDUCTIONS:
  PF             = 12% of Basic Pay (employee share)
  Income Tax     = Calculated on annual slab (Old regime simplified)
  Professional Tax = ₹200/month (₹150 if gross < ₹20k, ₹0 if < ₹15k)
  Loss of Pay    = (Basic / 26) × Absent Days

NET SALARY = Gross Salary − Total Deductions
```

### Income Tax Slabs (Simplified):
| Annual Income | Tax Rate |
|---------------|----------|
| Up to ₹2,50,000 | Nil |
| ₹2,50,001 – ₹5,00,000 | 5% |
| ₹5,00,001 – ₹10,00,000 | 20% |
| Above ₹10,00,000 | 30% |

---

## 🖥️ Frontend Components

### Pages
| Page | Route | Role | Description |
|------|-------|------|-------------|
| LoginPage | `/login` | Public | Authentication form with demo fill |
| DashboardPage | `/dashboard` | Admin | Analytics, charts, KPIs |
| EmployeesPage | `/employees` | Admin | CRUD table with search/filter |
| PayrollPage | `/payroll` | Admin | Monthly payroll processing |
| PayslipPage | `/payroll/:id` | Both | Printable payslip document |
| AttendancePage | `/attendance` | Admin | Attendance records & marking |
| MyPayslipsPage | `/my-payslips` | Employee | Own payslip history with YTD |
| ProfilePage | `/profile` | Both | Profile view & password change |

### Key React Patterns Used
- **Context API** (`AuthContext`) for global auth state
- **Custom hooks** (`useAuth`) for consuming context
- **Protected Routes** component for role-based access
- **Axios interceptors** via context for automatic auth headers
- **Debounced search** to reduce API calls
- **Optimistic UI** with toast notifications

---

## 🚀 Setup Guide

### Prerequisites
- Node.js v16+ and npm
- MongoDB (local or MongoDB Atlas)
- Git

### Step 1: Clone & Install

```bash
# Clone the repository
git clone <repo-url>
cd payroll-system

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/payroll_db
JWT_SECRET=your_very_secret_key_change_this
JWT_EXPIRE=30d
```

**For MongoDB Atlas:**
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/payroll_db
```

### Step 3: Seed the Database

```bash
cd backend
node config/seed.js
```

This creates:
- 1 Admin account
- 5 Employee accounts with salary structures

### Step 4: Start the Application

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev     # Uses nodemon for auto-restart
# OR
npm start       # Production mode
```
Server runs at: `http://localhost:5000`

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
```
App runs at: `http://localhost:3000`

### Step 5: Generate Demo Data

1. Login as Admin → `admin@company.com / Admin@1234`
2. Go to **Attendance** → Click "Generate Mock Data" for current month
3. Go to **Payroll** → Click "Process Payroll" for current month
4. Dashboard will now show real analytics!

---

## 🔐 Demo Credentials

| Role | Email | Password | Access |
|------|-------|----------|--------|
| Admin | admin@company.com | Admin@1234 | Full system access |
| Employee | rahul@company.com | Employee@1234 | Own payslips & profile |
| Employee | priya@company.com | Employee@1234 | Own payslips & profile |

---

## 🎨 UI Features

- **Dark sidebar** with gradient brand logo
- **Stat cards** with color-coded icons and hover effects
- **Bar & Doughnut charts** using Chart.js
- **Printable payslip** with professional layout
- **Responsive design** — works on mobile (hamburger menu)
- **Toast notifications** for all operations
- **Loading spinners** for async operations
- **Pagination** on employee and payroll tables
- **Search debouncing** to prevent API flooding

---

## 🧩 Bonus: AI Feature Suggestion

### 💡 AI-Based Salary Prediction & Anomaly Detection

**Concept:** Integrate a machine learning model that:

1. **Salary Benchmarking** — Predicts fair market salary for a role based on:
   - Department, designation, experience years
   - Location, company size, industry
   - Uses regression trained on public salary datasets

2. **Payroll Anomaly Detection** — Flags unusual patterns:
   - Sudden large salary changes
   - Duplicate payroll processing
   - Employees with abnormal deductions

3. **Attrition Risk Score** — Predicts employees likely to resign based on:
   - Salary vs. market rate gap
   - Leave patterns, attendance trends
   - Tenure, role stagnation

**Implementation Sketch:**
```javascript
// In payrollController.js — call Python ML service
const getSalaryRecommendation = async (department, designation, experience) => {
  const response = await axios.post('http://localhost:8000/predict-salary', {
    department, designation, experience_years: experience
  });
  return response.data.suggested_salary_range;
};
```

**Tech Stack for AI:**
- Python + FastAPI for ML microservice
- scikit-learn for regression model
- Training data: Glassdoor/LinkedIn salary surveys

---

## 🔮 PHP + MySQL Alternative

If using PHP instead of Node.js:

```
Backend:  PHP 8.x + Laravel (or plain PHP with PDO)
Database: MySQL with InnoDB
API:      RESTful controllers in Laravel
Auth:     Laravel Sanctum (token-based)
Frontend: Same React.js frontend (just change API base URL)
```

**MySQL Schema equivalent:**
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id VARCHAR(10) UNIQUE,
  first_name VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','employee') DEFAULT 'employee',
  department VARCHAR(50),
  designation VARCHAR(100),
  basic_pay DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payrolls (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT REFERENCES users(id),
  month TINYINT, year YEAR,
  gross_salary DECIMAL(10,2),
  total_deductions DECIMAL(10,2),
  net_salary DECIMAL(10,2),
  status ENUM('draft','processed','paid'),
  UNIQUE KEY unique_payroll (employee_id, month, year)
);
```

---

## 🛡️ Security Best Practices Implemented

1. **bcryptjs** — Passwords hashed with salt rounds=10
2. **JWT** — Stateless authentication, tokens expire in 30 days
3. **Role-based access** — Admin vs Employee middleware guards
4. **Input validation** — express-validator on all POST routes
5. **Password field** — Uses `select: false` in Mongoose, never returned
6. **CORS** — Configured to allow only frontend origin
7. **Error messages** — Generic for auth failures (prevents user enumeration)

---

## 📦 Production Deployment

### Option A: Single Server
```bash
# Build React app
cd frontend && npm run build

# Serve static files from Express
# Add to server.js:
app.use(express.static(path.join(__dirname, '../frontend/build')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../frontend/build/index.html')));
```

### Option B: Separate Deployment
- **Frontend:** Vercel, Netlify, or AWS S3 + CloudFront
- **Backend:** Railway, Render, Heroku, or AWS EC2
- **Database:** MongoDB Atlas (free tier available)

---

*Built as an Advanced Web Programming micro project. MIT License.*
