const mongoose = require('mongoose');

const salaryStructureSchema = new mongoose.Schema(
  {
    basic: { type: Number, required: true, default: 25000 },
    hraPercent: { type: Number, default: 40 },
    daPercent: { type: Number, default: 20 },
    pfPercent: { type: Number, default: 12 },
  },
  { _id: false }
);

const bankDetailsSchema = new mongoose.Schema(
  {
    accountNumber: { type: String, trim: true },
    bankName: { type: String, trim: true },
    ifsc: { type: String, trim: true },
    branch: { type: String, trim: true },
  },
  { _id: false }
);

const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    department: {
      type: String,
      required: true,
      enum: ['Teaching', 'Administration', 'Support', 'Management', 'Accounts'],
    },
    designation: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    joiningDate: { type: Date, required: true },
    salaryStructure: { type: salaryStructureSchema, required: true },
    bankDetails: { type: bankDetailsSchema, default: {} },
    status: { type: String, enum: ['active', 'inactive', 'on-leave'], default: 'active' },
    avatar: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Employee', employeeSchema);
