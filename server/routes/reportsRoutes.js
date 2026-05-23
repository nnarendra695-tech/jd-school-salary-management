const express = require('express');
const router = express.Router();
const {
  getMonthlySalaryReport,
  getAttendanceReport,
  getEmployeeSalaryReport,
} = require('../controllers/reportsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/salary', getMonthlySalaryReport);
router.get('/attendance', getAttendanceReport);
router.get('/employee-salary', getEmployeeSalaryReport);

module.exports = router;
