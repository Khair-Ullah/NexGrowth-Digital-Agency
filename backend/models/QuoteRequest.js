const mongoose = require('mongoose');

const quoteRequestSchema = new mongoose.Schema({
  clientInfo: {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true }
  },
  serviceType: { type: String, required: true, trim: true },
  businessSize: { type: String, required: true, trim: true },
  budgetRange: { type: String, required: true, trim: true },
  selectedServices: [String],
  estimatedCost: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now, index: true },
  viewed: { type: Boolean, default: false }
});

module.exports = mongoose.model('QuoteRequest', quoteRequestSchema);