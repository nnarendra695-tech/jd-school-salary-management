const express = require('express');
const router = express.Router();
const {
  markAttendance,
  bulkMarkAttendance,
  getAttendanceByMonth,
  getMonthlySummary,
  deleteAttendance,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/', markAttendance);
router.post('/bulk', bulkMarkAttendance);
router.get('/', getAttendanceByMonth);
router.get('/summary/:month/:year', getMonthlySummary);
router.delete('/:id', deleteAttendance);

module.exports = router;
