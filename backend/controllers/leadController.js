const Lead = require('../models/Lead');
const { logAdminAction } = require('../utils/logger');
const { validateObjectId, sanitizeString, safeText } = require('../utils/validation');

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const buildLeadPayload = (body) => ({
  name: safeText(body.name, 'Anonymous'),
  email: (body.email || '').trim().toLowerCase(),
  phone: safeText(body.phone),
  message: safeText(body.message),
  serviceInterest: safeText(body.serviceInterest, 'General Inquiry')
});

exports.createLead = async (req, res) => {
  try {
    const payload = buildLeadPayload(req.body);

    if (!payload.name || payload.name === 'Anonymous') {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    if (!payload.email || !isValidEmail(payload.email)) {
      return res.status(400).json({ success: false, message: 'A valid email is required' });
    }
    if (!payload.phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required' });
    }
    if (!payload.message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const lead = await Lead.create(payload);
    logAdminAction('create_lead', req, 'lead', lead._id);
    res.status(201).json({ success: true, message: 'Lead saved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to save lead' });
  }
};

exports.getLeads = async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: leads });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load leads' });
  }
};

exports.getLeadsCount = async (req, res) => {
  try {
    const total = await Lead.countDocuments();
    const unread = await Lead.countDocuments({ viewed: false });
    res.status(200).json({ success: true, total, unread });
  } catch (err) {
    res.status(500).json({ success: false, total: 0, unread: 0 });
  }
};

exports.markAllViewed = async (req, res) => {
  try {
    await Lead.updateMany({ viewed: false }, { viewed: true });
    res.status(200).json({ success: true, message: 'All leads marked as viewed' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to update leads' });
  }
};

exports.updateLeadStatus = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid lead id' });
    }
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });

    const status = sanitizeString(req.body.status);
    if (!['new', 'contacted', 'qualified'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    lead.status = status;
    await lead.save();
    logAdminAction('update_lead_status', req, 'lead', lead._id);
    res.json({ success: true, message: 'Lead status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to update lead' });
  }
};

exports.deleteLead = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid lead id' });
    }
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    logAdminAction('delete_lead', req, 'lead', lead._id);
    res.status(200).json({ success: true, message: 'Lead deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to delete lead' });
  }
};
