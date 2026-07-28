const QuoteRequest = require('../models/QuoteRequest');
const { safeText, sanitizeString } = require('../utils/validation');

exports.createQuote = async (req, res) => {
  try {
    const payload = {
      clientInfo: {
        name: safeText(req.body?.name || req.body?.clientInfo?.name, 'Anonymous'),
        email: sanitizeString(req.body?.email || req.body?.clientInfo?.email || '').toLowerCase().trim(),
        phone: safeText(req.body?.phone || req.body?.clientInfo?.phone || '')
      },
      serviceType: safeText(req.body?.serviceType || 'General Digital Marketing'),
      businessSize: safeText(req.body?.businessSize || 'Not Specified'),
      estimatedCost: safeText(req.body?.estimatedCost || '0'),
      budgetRange: safeText(req.body?.budgetRange || req.body?.estimatedCost || 'Not Specified')
    };

    if (!payload.clientInfo.email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    await QuoteRequest.create(payload);
    return res.status(201).json({ success: true, message: 'Quote request saved successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Unable to save quote request' });
  }
};

exports.getQuotes = async (req, res) => {
  try {
    const quotes = await QuoteRequest.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: quotes });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load quotes' });
  }
};

exports.getQuotesCount = async (req, res) => {
  try {
    const total = await QuoteRequest.countDocuments();
    const unread = await QuoteRequest.countDocuments({ viewed: false });
    res.status(200).json({ success: true, total, unread });
  } catch (err) {
    res.status(500).json({ success: false, total: 0, unread: 0 });
  }
};

exports.markAllViewed = async (req, res) => {
  try {
    await QuoteRequest.updateMany({ viewed: false }, { viewed: true });
    res.status(200).json({ success: true, message: 'All quotes marked as viewed' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to update quotes' });
  }
};
