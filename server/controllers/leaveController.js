const Leave = require('../models/Leave');
const asyncHandler = require('../utils/asyncHandler');

const getLeaves = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.employeeId) filter.employee = req.query.employeeId;

  const leaves = await Leave.find(filter)
    .populate('employee', 'employeeId fullName department')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: leaves.length, data: leaves });
});

const createLeave = asyncHandler(async (req, res) => {
  const from = new Date(req.body.fromDate);
  const leave = await Leave.create({
    ...req.body,
    month: from.getMonth() + 1,
    year: from.getFullYear(),
  });

  const populated = await leave.populate('employee', 'employeeId fullName department');
  res.status(201).json({ success: true, data: populated });
});

const updateLeaveStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const leave = await Leave.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  ).populate('employee', 'employeeId fullName department');

  if (!leave) {
    res.status(404);
    throw new Error('Leave not found');
  }

  res.json({ success: true, data: leave });
});

const deleteLeave = asyncHandler(async (req, res) => {
  const leave = await Leave.findByIdAndDelete(req.params.id);
  if (!leave) {
    res.status(404);
    throw new Error('Leave not found');
  }
  res.json({ success: true, message: 'Leave deleted' });
});

module.exports = { getLeaves, createLeave, updateLeaveStatus, deleteLeave };
