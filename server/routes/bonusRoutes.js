const express = require('express');
const router = express.Router();
const {
  getBonusDeductions,
  createBonusDeduction,
  deleteBonusDeduction,
} = require('../controllers/bonusController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getBonusDeductions).post(createBonusDeduction);
router.delete('/:id', deleteBonusDeduction);

module.exports = router;
