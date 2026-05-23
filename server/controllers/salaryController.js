const Salary = require('../models/Salary');
const asyncHandler = require('../utils/asyncHandler');
const {
  calculateEmployeeSalary,
  calculateAllSalaries,
} = require('../services/salaryService');

const getSalaries = asyncHandler(async (req, res) => {
  const { month, year, employeeId } = req.query;
  const filter = {};
  if (month) filter.month = parseInt(month);
  if (year) filter.year = parseInt(year);
  if (employeeId) filter.employee = employeeId;

  const salaries = await Salary.find(filter)
    .populate('employee', 'employeeId fullName department designation email phone bankDetails')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: salaries.length, data: salaries });
});

const getSalaryById = asyncHandler(async (req, res) => {
  const salary = await Salary.findById(req.params.id).populate(
    'employee',
    'employeeId fullName department designation email phone bankDetails salaryStructure joiningDate'
  );
  if (!salary) {
    res.status(404);
    throw new Error('Salary record not found');
  }
  res.json({ success: true, data: salary });
});

const calculateSalary = asyncHandler(async (req, res) => {
  const { employeeId, month, year } = req.body;
  const salary = await calculateEmployeeSalary(employeeId, month, year);
  res.json({ success: true, data: salary });
});

const calculateAll = asyncHandler(async (req, res) => {
  const { month, year } = req.body;
  const salaries = await calculateAllSalaries(month, year);
  res.json({ success: true, count: salaries.length, data: salaries });
});

const updatePaymentStatus = asyncHandler(async (req, res) => {
  const salary = await Salary.findByIdAndUpdate(
    req.params.id,
    { paymentStatus: 'paid', paidDate: new Date() },
    { new: true }
  ).populate('employee', 'employeeId fullName');

  if (!salary) {
    res.status(404);
    throw new Error('Salary not found');
  }

  res.json({ success: true, data: salary });
});

module.exports = {
  getSalaries,
  getSalaryById,
  calculateSalary,
  calculateAll,
  updatePaymentStatus,
};
