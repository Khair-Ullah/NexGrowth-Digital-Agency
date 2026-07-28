const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  excerpt: { type: String, required: true, trim: true },
  content: { type: String, required: true, trim: true },
  featuredImage: { type: String },
  author: { type: String, default: 'Admin', trim: true },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('Blog', blogSchema);