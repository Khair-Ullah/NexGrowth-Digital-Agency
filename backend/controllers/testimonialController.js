const Testimonial = require('../models/Testimonial');
const { logAdminAction } = require('../utils/logger');
const { validateObjectId, safeText } = require('../utils/validation');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

const buildTestimonialPayload = (body) => {
  const payload = {};
  if (body.clientName !== undefined) payload.clientName = safeText(body.clientName, 'Client');
  if (body.company !== undefined) payload.company = safeText(body.company, 'Company');
  if (body.feedback !== undefined) payload.feedback = safeText(body.feedback);
  if (body.rating !== undefined) payload.rating = Number(body.rating);
  if (body.verified !== undefined) payload.verified = Boolean(body.verified);
  return payload;
};

exports.getTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: testimonials });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load testimonials' });
  }
};

exports.createTestimonial = async (req, res) => {
  try {
    const payload = buildTestimonialPayload(req.body);
    if (!payload.clientName || !payload.feedback || !payload.company || !payload.rating) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    if (req.file) {
      payload.photo = `${BASE_URL}/uploads/${req.file.filename}`;
    } else {
      payload.photo = payload.photo || '';
    }

    const testimonial = await Testimonial.create(payload);
    logAdminAction('create_testimonial', req, 'testimonial', testimonial._id);
    res.status(201).json({ success: true, data: testimonial });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to create testimonial' });
  }
};

exports.updateTestimonial = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid testimonial id' });
    }

    const payload = buildTestimonialPayload(req.body);

    if (req.file) {
      payload.photo = `${BASE_URL}/uploads/${req.file.filename}`;
    }

    const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!testimonial) return res.status(404).json({ success: false, message: 'Testimonial not found' });

    logAdminAction('update_testimonial', req, 'testimonial', testimonial._id);
    res.status(200).json({ success: true, data: testimonial });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to update testimonial' });
  }
};

exports.deleteTestimonial = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid testimonial id' });
    }
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
    if (!testimonial) return res.status(404).json({ success: false, message: 'Testimonial not found' });
    logAdminAction('delete_testimonial', req, 'testimonial', testimonial._id);
    res.status(200).json({ success: true, message: 'Testimonial deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to delete testimonial' });
  }
};
