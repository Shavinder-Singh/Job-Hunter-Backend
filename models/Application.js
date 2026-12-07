const mongoose = require('mongoose');
const s = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  phone: { type: String, required: [true, 'Phone number is required'] },
  resumeLink: { type: String },
  coverLetter: { type: String },
  status: { type: String, enum: ['Applied', 'Shortlisted', 'Rejected', 'Hired'], default: 'Applied' },
}, { timestamps: true });
s.index({ job: 1, applicant: 1 }, { unique: true });
module.exports = mongoose.model('Application', s);
