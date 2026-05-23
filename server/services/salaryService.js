const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const BonusDeduction = require('../models/BonusDeduction');
const Salary = require('../models/Salary');
const Settings = require('../models/Settings');
const { computeSalary } = require('../utils/salaryCalculator');

/**
 * Get attendance summary for employee in a month
 */
const getAttendanceSummary = async (employeeId, month, year) => {
  const records = await Attendance.find({ employee: employeeId, month, year });

  let presentDays = 0;
  let absentDays = 0;
  let halfDays = 0;

  records.forEach((r) => {
    if (r.status === 'present') presentDays++;
    else if (r.status === 'absent') absentDays++;
    else if (r.status === 'half-day') halfDays++;
  });

  return { presentDays, absentDays, halfDays, totalRecords: records.length };
};

/**
 * Calculate and save salary for one employee
 */
const calculateEmployeeSalary = async (employeeId, month, year) => {
  const employee = await Employee.findById(employeeId);
  if (!employee) throw new Error('Employee not found');

  const settings = (await Settings.findOne()) || { workingDaysPerMonth: 26 };
  const attendance = await getAttendanceSummary(employeeId, month, year);

  const bonusRecords = await BonusDeduction.find({
    employee: employeeId,
    month,
    year,
    type: 'bonus',
  });
  const deductionRecords = await BonusDeduction.find({
    employee: employeeId,
    month,
    year,
    type: 'deduction',
  });

  const bonus = bonusRecords.reduce((sum, b) => sum + b.amount, 0);
  const otherDeductions = deductionRecords.reduce((sum, d) => sum + d.amount, 0);

  const { basic, hraPercent, daPercent, pfPercent } = employee.salaryStructure;

  const breakdown = computeSalary({
    basic,
    hraPercent,
    daPercent,
    pfPercent,
    bonus,
    overtime: 0,
    absentDays: attendance.absentDays,
    halfDays: attendance.halfDays,
    otherDeductions,
    workingDays: settings.workingDaysPerMonth || 26,
  });

  const salaryData = {
    employee: employeeId,
    month,
    year,
    ...breakdown,
    presentDays: attendance.presentDays,
    absentDays: attendance.absentDays,
    halfDays: attendance.halfDays,
  };

  const salary = await Salary.findOneAndUpdate(
    { employee: employeeId, month, year },
    salaryData,
    { new: true, upsert: true, runValidators: true }
  ).populate('employee', 'employeeId fullName department designation');

  return salary;
};

/**
 * Calculate salary for all active employees
 */
const calculateAllSalaries = async (month, year) => {
  const employees = await Employee.find({ status: 'active' });
  const results = [];

  for (const emp of employees) {
    const salary = await calculateEmployeeSalary(emp._id, month, year);
    results.push(salary);
  }

  return results;
};

module.exports = {
  getAttendanceSummary,
  calculateEmployeeSalary,
  calculateAllSalaries,
};
