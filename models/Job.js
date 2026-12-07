const mongoose = require('mongoose');
const jobSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Job title is required'], trim: true },
  company: { type: String, required: [true, 'Company name is required'], trim: true },
  location: { type: String, required: [true, 'Location is required'], trim: true },
  type: { type: String, enum: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'], default: 'Full-time' },
  category: { type: String, default: 'Technology' },
  salaryMin: { type: Number, min: 0, default: 0 }, // in LPA (₹ lakhs per annum)
  salaryMax: { type: Number, min: 0, default: 0 },
  experience: { type: String, default: 'Fresher' },
  description: { type: String, required: [true, 'Description is required'] },
  skills: [String],
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });
module.exports = mongoose.model('Job', jobSchema);
