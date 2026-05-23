const BonusDeduction = require('../models/BonusDeduction');
const asyncHandler = require('../utils/asyncHandler');

const getBonusDeductions = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.type) filter.type = req.query.type;
  if (req.query.month) filter.month = parseInt(req.query.month);
  if (req.query.year) filter.year = parseInt(req.query.year);
  if (req.query.employeeId) filter.employee = req.query.employeeId;

  const records = await BonusDeduction.find(filter)
    .populate('employee', 'employeeId fullName department')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: records.length, data: records });
});

const createBonusDeduction = asyncHandler(async (req, res) => {
  const record = await BonusDeduction.create(req.body);
  const populated = await record.populate('employee', 'employeeId fullName department');
  res.status(201).json({ success: true, data: populated });
});

const deleteBonusDeduction = asyncHandler(async (req, res) => {
  const record = await BonusDeduction.findByIdAndDelete(req.params.id);
  if (!record) {
    res.status(404);
    throw new Error('Record not found');
  }
  res.json({ success: true, message: 'Record deleted' });
});

module.exports = { getBonusDeductions, createBonusDeduction, deleteBonusDeduction };
