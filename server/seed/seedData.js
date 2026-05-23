const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const BonusDeduction = require('../models/BonusDeduction');
const Settings = require('../models/Settings');
const Salary = require('../models/Salary');
const { calculateAllSalaries } = require('../services/salaryService');

const employees = [
  {
    employeeId: 'JD001',
    fullName: 'Rajesh Kumar',
    department: 'Teaching',
    designation: 'Senior Teacher',
    phone: '9876543210',
    email: 'rajesh.kumar@jdschool.com',
    joiningDate: new Date('2018-06-15'),
    salaryStructure: { basic: 45000, hraPercent: 40, daPercent: 20, pfPercent: 12 },
    bankDetails: { accountNumber: '1234567890', bankName: 'SBI', ifsc: 'SBIN0001234', branch: 'Main Branch' },
    status: 'active',
  },
  {
    employeeId: 'JD002',
    fullName: 'Priya Sharma',
    department: 'Teaching',
    designation: 'Teacher',
    phone: '9876543211',
    email: 'priya.sharma@jdschool.com',
    joiningDate: new Date('2020-01-10'),
    salaryStructure: { basic: 35000, hraPercent: 40, daPercent: 20, pfPercent: 12 },
    bankDetails: { accountNumber: '2345678901', bankName: 'HDFC', ifsc: 'HDFC0001234', branch: 'City Branch' },
    status: 'active',
  },
  {
    employeeId: 'JD003',
    fullName: 'Amit Patel',
    department: 'Administration',
    designation: 'Office Manager',
    phone: '9876543212',
    email: 'amit.patel@jdschool.com',
    joiningDate: new Date('2019-03-20'),
    salaryStructure: { basic: 40000, hraPercent: 40, daPercent: 20, pfPercent: 12 },
    bankDetails: { accountNumber: '3456789012', bankName: 'ICICI', ifsc: 'ICIC0001234', branch: 'Central' },
    status: 'active',
  },
  {
    employeeId: 'JD004',
    fullName: 'Sunita Devi',
    department: 'Support',
    designation: 'Lab Assistant',
    phone: '9876543213',
    email: 'sunita.devi@jdschool.com',
    joiningDate: new Date('2021-08-01'),
    salaryStructure: { basic: 22000, hraPercent: 40, daPercent: 20, pfPercent: 12 },
    bankDetails: { accountNumber: '4567890123', bankName: 'PNB', ifsc: 'PUNB0001234', branch: 'East Branch' },
    status: 'active',
  },
  {
    employeeId: 'JD005',
    fullName: 'Vikram Singh',
    department: 'Management',
    designation: 'Principal',
    phone: '9876543214',
    email: 'vikram.singh@jdschool.com',
    joiningDate: new Date('2015-04-01'),
    salaryStructure: { basic: 80000, hraPercent: 40, daPercent: 20, pfPercent: 12 },
    bankDetails: { accountNumber: '5678901234', bankName: 'Axis', ifsc: 'UTIB0001234', branch: 'HQ Branch' },
    status: 'active',
  },
  {
    employeeId: 'JD006',
    fullName: 'Anita Gupta',
    department: 'Accounts',
    designation: 'Accountant',
    phone: '9876543215',
    email: 'anita.gupta@jdschool.com',
    joiningDate: new Date('2017-11-15'),
    salaryStructure: { basic: 38000, hraPercent: 40, daPercent: 20, pfPercent: 12 },
    bankDetails: { accountNumber: '6789012345', bankName: 'BOB', ifsc: 'BARB0001234', branch: 'West Branch' },
    status: 'active',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await Admin.deleteMany();
    await Employee.deleteMany();
    await Attendance.deleteMany();
    await Leave.deleteMany();
    await BonusDeduction.deleteMany();
    await Salary.deleteMany();
    await Settings.deleteMany();

    console.log('Creating admin...');
    await Admin.create({
      name: 'School Admin',
      email: 'admin@jdschool.com',
      password: 'admin123',
      role: 'superadmin',
    });

    console.log('Creating settings...');
    await Settings.create({
      schoolName: 'J D School',
      schoolAddress: '123 Education Lane, Knowledge City, State - 400001',
      schoolPhone: '+91 98765 43210',
      schoolEmail: 'info@jdschool.com',
      workingDaysPerMonth: 26,
    });

    console.log('Creating employees...');
    const createdEmployees = await Employee.insertMany(employees);

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    console.log('Creating attendance records...');
    const statuses = ['present', 'present', 'present', 'absent', 'half-day'];
    for (const emp of createdEmployees) {
      for (let day = 1; day <= 20; day++) {
        const date = new Date(year, month - 1, day);
        if (date > now) break;
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        await Attendance.create({
          employee: emp._id,
          date,
          status,
          month,
          year,
        });
      }
    }

    console.log('Creating leave records...');
    await Leave.create({
      employee: createdEmployees[1]._id,
      leaveType: 'sick',
      fromDate: new Date(year, month - 1, 5),
      toDate: new Date(year, month - 1, 6),
      days: 2,
      reason: 'Medical leave',
      status: 'approved',
      month,
      year,
    });

    console.log('Creating bonus records...');
    await BonusDeduction.create({
      employee: createdEmployees[0]._id,
      type: 'bonus',
      amount: 5000,
      reason: 'Performance bonus',
      month,
      year,
    });

    console.log('Calculating salaries...');
    await calculateAllSalaries(month, year);

    console.log('Seed completed successfully!');
    console.log('Login: admin@jdschool.com / admin123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
