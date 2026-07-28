const mongoose = require('mongoose');

const caseStudySchema = new mongoose.Schema({
  title: { type: String, required: true },
  client: { type: String, required: true },
  industry: { type: String, required: true },
  problem: { type: String, required: true },
  strategy: { type: String, required: true },
  results: { type: String, required: true },
  image: { type: String }, // Image path stored here
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CaseStudy', caseStudySchema);