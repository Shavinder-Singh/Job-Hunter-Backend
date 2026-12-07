const mongoose = require('mongoose');
module.exports = mongoose.model('Message', new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  email: { type: String, required: [true, 'Email is required'], trim: true },
  subject: { type: String, trim: true },
  message: { type: String, required: [true, 'Message is required'] },
}, { timestamps: true }));
