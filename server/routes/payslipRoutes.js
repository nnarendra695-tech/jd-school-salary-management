const express = require('express');
const router = express.Router();
const { generatePayslipPDF, getPayslipData } = require('../controllers/payslipController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/:id/pdf', generatePayslipPDF);
router.get('/:id', getPayslipData);

module.exports = router;
