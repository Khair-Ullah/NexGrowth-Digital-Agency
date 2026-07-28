const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
  clientName: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  feedback: { type: String, required: true, trim: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  photo: { type: String, trim: true },
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('Testimonial', testimonialSchema);
