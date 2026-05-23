const Employee = require('../models/Employee');
const asyncHandler = require('../utils/asyncHandler');

const getEmployees = asyncHandler(async (req, res) => {
  const { search, department, status } = req.query;
  const filter = {};

  if (department) filter.department = department;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { employeeId: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const employees = await Employee.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: employees.length, data: employees });
});

const getEmployeeById = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }
  res.json({ success: true, data: employee });
});

const createEmployee = asyncHandler(async (req, res) => {
  const exists = await Employee.findOne({ employeeId: req.body.employeeId });
  if (exists) {
    res.status(400);
    throw new Error('Employee ID already exists');
  }

  const employee = await Employee.create(req.body);
  res.status(201).json({ success: true, data: employee });
});

const updateEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }
  res.json({ success: true, data: employee });
});

const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findByIdAndDelete(req.params.id);
  if (!employee) {
    res.status(404);
    throw new Error('Employee not found');
  }
  res.json({ success: true, message: 'Employee removed' });
});

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
