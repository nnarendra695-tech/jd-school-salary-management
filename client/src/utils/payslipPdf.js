import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { MONTHS, formatCurrency } from './helpers';

/**
 * Generate payslip PDF on the client using jsPDF
 */
export const generateClientPayslipPDF = (salary, settings = {}) => {
  const doc = new jsPDF();
  const emp = salary.employee;
  const schoolName = settings.schoolName || 'J D School';
  const period = `${MONTHS[salary.month - 1]} ${salary.year}`;

  // Header
  doc.setFontSize(20);
  doc.setTextColor(30, 64, 175);
  doc.text(schoolName, 105, 20, { align: 'center' });
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(settings.schoolAddress || '', 105, 28, { align: 'center' });
  doc.setFontSize(14);
  doc.setTextColor(0);
  doc.text('SALARY PAYSLIP', 105, 40, { align: 'center' });

  // Employee info
  doc.setFontSize(10);
  let y = 50;
  const lines = [
    `Pay Period: ${period}`,
    `Employee ID: ${emp.employeeId}`,
    `Name: ${emp.fullName}`,
    `Department: ${emp.department} | Designation: ${emp.designation}`,
  ];
  lines.forEach((line) => {
    doc.text(line, 14, y);
    y += 7;
  });

  // Earnings table
  doc.autoTable({
    startY: y + 5,
    head: [['Earnings', 'Amount (Rs.)']],
    body: [
      ['Basic Salary', salary.basic],
      ['HRA', salary.hra],
      ['DA', salary.da],
      ['Bonus', salary.bonus],
      ['Overtime', salary.overtime],
      ['Gross Salary', salary.grossSalary],
    ].map(([label, amt]) => [label, formatCurrency(amt).replace('₹', '')]),
    theme: 'grid',
    headStyles: { fillColor: [30, 64, 175] },
  });

  // Deductions table
  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 5,
    head: [['Deductions', 'Amount (Rs.)']],
    body: [
      ['PF Deduction', salary.pfDeduction],
      ['Leave Deduction', salary.leaveDeduction],
      ['Tax Deduction', salary.taxDeduction],
      ['Other Deductions', salary.otherDeductions],
      ['Total Deductions', salary.totalDeductions],
    ].map(([label, amt]) => [label, formatCurrency(amt).replace('₹', '')]),
    theme: 'grid',
    headStyles: { fillColor: [220, 38, 38] },
  });

  // Net salary
  const netY = doc.lastAutoTable.finalY + 10;
  doc.setFillColor(30, 64, 175);
  doc.rect(14, netY, 182, 12, 'F');
  doc.setTextColor(255);
  doc.setFontSize(12);
  doc.text(`NET SALARY: ${formatCurrency(salary.netSalary)}`, 105, netY + 8, { align: 'center' });

  doc.setTextColor(100);
  doc.setFontSize(9);
  doc.text(
    `Present: ${salary.presentDays} | Absent: ${salary.absentDays} | Half: ${salary.halfDays} | Status: ${salary.paymentStatus}`,
    14,
    netY + 22
  );

  doc.save(`payslip-${emp.employeeId}-${salary.month}-${salary.year}.pdf`);
};

/**
 * Export report data to Excel-compatible CSV
 */
export const exportToCSV = (data, filename) => {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map((row) =>
      headers.map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
