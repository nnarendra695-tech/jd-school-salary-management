const Salary = require('../models/Salary');
const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const asyncHandler = require('../utils/asyncHandler');

const getMonthlySalaryReport = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const filter = {};
  if (month) filter.month = parseInt(month);
  if (year) filter.year = parseInt(year);

  const salaries = await Salary.find(filter)
    .populate('employee', 'employeeId fullName department designation')
    .sort({ 'employee.fullName': 1 });

  const totals = salaries.reduce(
    (acc, s) => ({
      gross: acc.gross + s.grossSalary,
      deductions: acc.deductions + s.totalDeductions,
      net: acc.net + s.netSalary,
    }),
    { gross: 0, deductions: 0, net: 0 }
  );

  res.json({ success: true, data: { salaries, totals, month, year } });
});

const getAttendanceReport = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const employees = await Employee.find({ status: 'active' });
  const report = [];

  for (const emp of employees) {
    const records = await Attendance.find({
      employee: emp._id,
      month: parseInt(month),
      year: parseInt(year),
    });

    report.push({
      employee: emp,
      present: records.filter((r) => r.status === 'present').length,
      absent: records.filter((r) => r.status === 'absent').length,
      halfDay: records.filter((r) => r.status === 'half-day').length,
    });
  }

  res.json({ success: true, data: report });
});

const getEmployeeSalaryReport = asyncHandler(async (req, res) => {
  const { employeeId, year } = req.query;
  const salaries = await Salary.find({
    employee: employeeId,
    year: parseInt(year),
  })
    .populate('employee', 'employeeId fullName department designation')
    .sort({ month: 1 });

  const annualTotal = salaries.reduce((sum, s) => sum + s.netSalary, 0);

  res.json({ success: true, data: { salaries, annualTotal, year } });
});

module.exports = {
  getMonthlySalaryReport,
  getAttendanceReport,
  getEmployeeSalaryReport,
};
