const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true, trim: true }, // e.g. EMP-0001
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    department: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    joiningDate: { type: Date },
    status: { type: String, enum: ['active', 'suspended', 'terminated', 'resigned'], default: 'active' },
    previousRecord: { type: String, trim: true, default: '' }, // used per Sec24(10) when awarding punishment
  },
  { timestamps: true }
);

module.exports = mongoose.model('Employee', employeeSchema);
