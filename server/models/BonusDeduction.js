const mongoose = require('mongoose');

const bonusDeductionSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    type: { type: String, enum: ['bonus', 'deduction'], required: true },
    amount: { type: Number, required: true },
    reason: { type: String, required: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    applied: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BonusDeduction', bonusDeductionSchema);
