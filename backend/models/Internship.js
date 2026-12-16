const mongoose = require('mongoose');
const { STATUSES, WORK_TYPES } = require('../utils/constants');

const internshipSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot be more than 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [100, 'Role cannot be more than 100 characters'],
    },
    location: { type: String, trim: true, default: '', maxlength: 100 },
    type: {
      type: String,
      enum: { values: WORK_TYPES, message: 'Type must be one of: ' + WORK_TYPES.join(', ') },
      default: 'On-site',
    },
    stipend: { type: Number, min: [0, 'Stipend cannot be negative'], default: 0 },
    link: { type: String, trim: true, default: '', maxlength: 300 },
    requiredSkills: { type: [String], default: [] },
    deadline: { type: Date, default: null },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be one of: ' + STATUSES.join(', ') },
      default: 'Saved',
    },
    notes: { type: String, trim: true, default: '', maxlength: [1000, 'Notes cannot be more than 1000 characters'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Internship', internshipSchema);
