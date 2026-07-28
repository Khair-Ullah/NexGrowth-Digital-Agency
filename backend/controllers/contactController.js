const Contact = require('../models/Contact');
const { safeText, sanitizeString } = require('../utils/validation');

exports.createContact = async (req, res) => {
  try {
    const payload = {
      name: safeText(req.body.name, 'Anonymous'),
      email: sanitizeString(req.body.email).toLowerCase(),
      subject: safeText(req.body.subject, 'General Inquiry'),
      message: safeText(req.body.message)
    };

    if (!payload.email || !payload.message) {
      return res.status(400).json({ success: false, message: 'Email and message are required' });
    }

    await Contact.create(payload);
    res.status(201).json({ success: true, message: 'Contact saved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to save contact request' });
  }
};

exports.getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: contacts });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load contacts' });
  }
};
