const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    schoolName: { type: String, default: 'J D School' },
    schoolAddress: { type: String, default: '123 Education Lane, City, State - 400001' },
    schoolPhone: { type: String, default: '+91 98765 43210' },
    schoolEmail: { type: String, default: 'info@jdschool.com' },
    schoolLogo: { type: String, default: '' },
    workingDaysPerMonth: { type: Number, default: 26 },
    pfPercent: { type: Number, default: 12 },
    taxEnabled: { type: Boolean, default: true },
    currency: { type: String, default: 'INR' },
    financialYearStart: { type: Number, default: 4 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
