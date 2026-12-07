const mongoose = require('mongoose');
module.exports = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: [6, 'Password must be at least 6 characters'] },
  role: { type: String, enum: ['seeker', 'employer'], default: 'seeker' },
  company: { type: String, trim: true },
  phone: { type: String, trim: true },
  location: { type: String, trim: true },
  headline: { type: String, trim: true },
  skills: [String],
  resumeLink: { type: String, trim: true },
  savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
}, { timestamps: true }));
