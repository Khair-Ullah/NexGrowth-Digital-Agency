const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  message: { type: String },
  serviceInterest: { type: String, default: 'General Inquiry' },
  status: { 
    type: String, 
    enum: ['new', 'contacted', 'qualified'], 
    default: 'new' 
  },
  source: { type: String, default: 'Contact Form' },
  createdAt: { type: Date, default: Date.now },
  viewed: { type: Boolean, default: false }
});

module.exports = mongoose.model('Lead', leadSchema);