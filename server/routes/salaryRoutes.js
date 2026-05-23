const express = require('express');
const router = express.Router();
const {
  getSalaries,
  getSalaryById,
  calculateSalary,
  calculateAll,
  updatePaymentStatus,
} = require('../controllers/salaryController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getSalaries);
router.get('/:id', getSalaryById);
router.post('/calculate', calculateSalary);
router.post('/calculate-all', calculateAll);
router.put('/:id/pay', updatePaymentStatus);

module.exports = router;
