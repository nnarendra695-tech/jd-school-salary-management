const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Salary = require('../models/Salary');
const Leave = require('../models/Leave');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const month = parseInt(req.query.month) || now.getMonth() + 1;
  const year = parseInt(req.query.year) || now.getFullYear();

  const totalEmployees = await Employee.countDocuments();
  const activeEmployees = await Employee.countDocuments({ status: 'active' });

  const salaries = await Salary.find({ month, year });
  const monthlyPayroll = salaries.reduce((sum, s) => sum + s.netSalary, 0);
  const pendingPayments = salaries.filter((s) => s.paymentStatus === 'pending').length;

  const attendanceRecords = await Attendance.find({ month, year });
  const presentCount = attendanceRecords.filter((r) => r.status === 'present').length;
  const absentCount = attendanceRecords.filter((r) => r.status === 'absent').length;
  const halfDayCount = attendanceRecords.filter((r) => r.status === 'half-day').length;

  const pendingLeaves = await Leave.countDocuments({ status: 'pending' });

  // Last 6 months payroll trend
  const payrollTrend = [];
  for (let i = 5; i >= 0; i--) {
    let m = month - i;
    let y = year;
    if (m <= 0) {
      m += 12;
      y -= 1;
    }
    const monthSalaries = await Salary.find({ month: m, year: y });
    payrollTrend.push({
      month: m,
      year: y,
      label: `${getMonthName(m)} ${y}`,
      total: monthSalaries.reduce((sum, s) => sum + s.netSalary, 0),
    });
  }

  // Department-wise employee count
  const departments = await Employee.aggregate([
    { $group: { _id: '$department', count: { $sum: 1 } } },
  ]);

  // Recent activities
  const recentSalaries = await Salary.find()
    .populate('employee', 'fullName employeeId')
    .sort({ updatedAt: -1 })
    .limit(5);

  const recentLeaves = await Leave.find()
    .populate('employee', 'fullName employeeId')
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    success: true,
    data: {
      totalEmployees,
      activeEmployees,
      monthlyPayroll,
      pendingPayments,
      attendance: { present: presentCount, absent: absentCount, halfDay: halfDayCount },
      pendingLeaves,
      payrollTrend,
      departments,
      recentActivities: {
        salaries: recentSalaries,
        leaves: recentLeaves,
      },
    },
  });
});

function getMonthName(m) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[m - 1] || '';
}

module.exports = { getDashboardStats };
