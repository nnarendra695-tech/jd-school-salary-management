const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const asyncHandler = require('../utils/asyncHandler');

const markAttendance = asyncHandler(async (req, res) => {
  const { employeeId, date, status, remarks } = req.body;
  const d = new Date(date);
  const month = d.getMonth() + 1;
  const year = d.getFullYear();

  const attendance = await Attendance.findOneAndUpdate(
    { employee: employeeId, date: new Date(date.split('T')[0]) },
    { employee: employeeId, date: d, status, month, year, remarks },
    { new: true, upsert: true, runValidators: true }
  ).populate('employee', 'employeeId fullName department');

  res.status(201).json({ success: true, data: attendance });
});

const bulkMarkAttendance = asyncHandler(async (req, res) => {
  const { date, records } = req.body;
  const d = new Date(date);
  const month = d.getMonth() + 1;
  const year = d.getFullYear();
  const results = [];

  for (const record of records) {
    const att = await Attendance.findOneAndUpdate(
      { employee: record.employeeId, date: d },
      {
        employee: record.employeeId,
        date: d,
        status: record.status,
        month,
        year,
        remarks: record.remarks || '',
      },
      { new: true, upsert: true }
    );
    results.push(att);
  }

  res.json({ success: true, count: results.length, data: results });
});

const getAttendanceByMonth = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const filter = {};
  if (month) filter.month = parseInt(month);
  if (year) filter.year = parseInt(year);
  if (req.query.employeeId) filter.employee = req.query.employeeId;

  const attendance = await Attendance.find(filter)
    .populate('employee', 'employeeId fullName department designation')
    .sort({ date: -1 });

  res.json({ success: true, count: attendance.length, data: attendance });
});

const getMonthlySummary = asyncHandler(async (req, res) => {
  const { month, year } = req.params;
  const employees = await Employee.find({ status: 'active' });
  const summary = [];

  for (const emp of employees) {
    const records = await Attendance.find({
      employee: emp._id,
      month: parseInt(month),
      year: parseInt(year),
    });

    const present = records.filter((r) => r.status === 'present').length;
    const absent = records.filter((r) => r.status === 'absent').length;
    const halfDay = records.filter((r) => r.status === 'half-day').length;

    summary.push({
      employee: emp,
      present,
      absent,
      halfDay,
      total: records.length,
    });
  }

  res.json({ success: true, data: summary });
});

const deleteAttendance = asyncHandler(async (req, res) => {
  const att = await Attendance.findByIdAndDelete(req.params.id);
  if (!att) {
    res.status(404);
    throw new Error('Attendance record not found');
  }
  res.json({ success: true, message: 'Attendance deleted' });
});

module.exports = {
  markAttendance,
  bulkMarkAttendance,
  getAttendanceByMonth,
  getMonthlySummary,
  deleteAttendance,
};
