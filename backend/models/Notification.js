const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  senderName: { type: String, trim: true, default: 'Unknown' },
  senderEmail: { type: String, required: true, trim: true, lowercase: true, index: true },
  subject: { type: String, trim: true, default: 'No Subject' },
  body: { type: String, default: '' },
  isRead: { type: Boolean, default: false, index: true },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('Notification', notificationSchema);
