const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  description: { type: String, required: true, trim: true },
  icon: { type: String, trim: true }, 
  image: { type: String },
  benefits: [String],
  process: [{ step: String, description: String }],
  pricing: [{
    name: String,
    price: String,
    features: [String]
  }],
  ctaText: { type: String, default: 'Get a Quote', trim: true },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('Service', serviceSchema);