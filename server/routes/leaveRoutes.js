const express = require('express');
const router = express.Router();
const {
  getLeaves,
  createLeave,
  updateLeaveStatus,
  deleteLeave,
} = require('../controllers/leaveController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getLeaves).post(createLeave);
router.put('/:id/status', updateLeaveStatus);
router.delete('/:id', deleteLeave);

module.exports = router;
