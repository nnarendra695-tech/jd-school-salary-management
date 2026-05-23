const PDFDocument = require('pdfkit');
const Salary = require('../models/Salary');
const Settings = require('../models/Settings');
const asyncHandler = require('../utils/asyncHandler');

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * Generate PDF payslip for a salary record
 */
const generatePayslipPDF = asyncHandler(async (req, res) => {
  const salary = await Salary.findById(req.params.id).populate(
    'employee',
    'employeeId fullName department designation email phone bankDetails joiningDate'
  );

  if (!salary) {
    res.status(404);
    throw new Error('Salary record not found');
  }

  const settings = (await Settings.findOne()) || {
    schoolName: 'J D School',
    schoolAddress: '123 Education Lane',
    schoolPhone: '+91 98765 43210',
    schoolEmail: 'info@jdschool.com',
  };

  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  const emp = salary.employee;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=payslip-${emp.employeeId}-${salary.month}-${salary.year}.pdf`
  );

  doc.pipe(res);

  // Header
  doc.fontSize(22).fillColor('#1e40af').text(settings.schoolName, { align: 'center' });
  doc.fontSize(10).fillColor('#666').text(settings.schoolAddress, { align: 'center' });
  doc.text(`${settings.schoolPhone} | ${settings.schoolEmail}`, { align: 'center' });
  doc.moveDown();
  doc.fontSize(16).fillColor('#000').text('SALARY PAYSLIP', { align: 'center', underline: true });
  doc.moveDown();

  // Employee details
  doc.fontSize(11).fillColor('#333');
  const period = `${MONTHS[salary.month - 1]} ${salary.year}`;
  doc.text(`Pay Period: ${period}`);
  doc.text(`Employee ID: ${emp.employeeId}`);
  doc.text(`Name: ${emp.fullName}`);
  doc.text(`Department: ${emp.department} | Designation: ${emp.designation}`);
  doc.text(`Email: ${emp.email} | Phone: ${emp.phone}`);
  doc.moveDown();

  // Earnings table
  doc.fontSize(12).fillColor('#1e40af').text('EARNINGS', { underline: true });
  doc.moveDown(0.5);
  const earnings = [
    ['Basic Salary', salary.basic],
    ['HRA', salary.hra],
    ['DA', salary.da],
    ['Bonus', salary.bonus],
    ['Overtime', salary.overtime],
  ];
  earnings.forEach(([label, amount]) => {
    doc.fontSize(10).fillColor('#333').text(`${label}:`, 50, doc.y, { continued: true });
    doc.text(`Rs. ${amount.toLocaleString('en-IN')}`, { align: 'right' });
  });
  doc.moveDown();
  doc.fontSize(11).text(`Gross Salary: Rs. ${salary.grossSalary.toLocaleString('en-IN')}`, { align: 'right' });
  doc.moveDown();

  // Deductions
  doc.fontSize(12).fillColor('#dc2626').text('DEDUCTIONS', { underline: true });
  doc.moveDown(0.5);
  const deductions = [
    ['PF Deduction', salary.pfDeduction],
    ['Leave Deduction', salary.leaveDeduction],
    ['Tax Deduction', salary.taxDeduction],
    ['Other Deductions', salary.otherDeductions],
  ];
  deductions.forEach(([label, amount]) => {
    doc.fontSize(10).fillColor('#333').text(`${label}:`, 50, doc.y, { continued: true });
    doc.text(`Rs. ${amount.toLocaleString('en-IN')}`, { align: 'right' });
  });
  doc.moveDown();
  doc.fontSize(11).text(`Total Deductions: Rs. ${salary.totalDeductions.toLocaleString('en-IN')}`, { align: 'right' });
  doc.moveDown(2);

  // Net salary box
  doc.rect(50, doc.y, 495, 40).fillAndStroke('#1e40af', '#1e40af');
  doc.fillColor('#fff').fontSize(14).text(
    `NET SALARY: Rs. ${salary.netSalary.toLocaleString('en-IN')}`,
    50,
    doc.y + 12,
    { align: 'center', width: 495 }
  );
  doc.moveDown(3);

  // Attendance summary
  doc.fillColor('#333').fontSize(10);
  doc.text(`Present Days: ${salary.presentDays} | Absent: ${salary.absentDays} | Half Days: ${salary.halfDays}`);
  doc.text(`Payment Status: ${salary.paymentStatus.toUpperCase()}`);

  if (emp.bankDetails?.accountNumber) {
    doc.moveDown();
    doc.text(`Bank: ${emp.bankDetails.bankName || 'N/A'} | A/C: ${emp.bankDetails.accountNumber} | IFSC: ${emp.bankDetails.ifsc || 'N/A'}`);
  }

  doc.moveDown(2);
  doc.fontSize(9).fillColor('#999').text('This is a computer-generated payslip. No signature required.', { align: 'center' });

  doc.end();
});

/**
 * Get payslip data as JSON (for frontend PDF generation)
 */
const getPayslipData = asyncHandler(async (req, res) => {
  const salary = await Salary.findById(req.params.id).populate(
    'employee',
    'employeeId fullName department designation email phone bankDetails joiningDate'
  );

  if (!salary) {
    res.status(404);
    throw new Error('Salary record not found');
  }

  const settings = (await Settings.findOne()) || {};
  res.json({ success: true, data: { salary, settings } });
});

module.exports = { generatePayslipPDF, getPayslipData };
