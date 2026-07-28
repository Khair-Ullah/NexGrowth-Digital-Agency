const Service = require('../models/Service');
const { logAdminAction } = require('../utils/logger');
const { validateObjectId, normalizeSlug, safeText } = require('../utils/validation');

const buildServicePayload = (body, file) => {
  const payload = {};
  if (body.title !== undefined) payload.title = safeText(body.title, 'Untitled Service');
  if (body.slug !== undefined) payload.slug = normalizeSlug(body.slug || payload.title);
  if (body.description !== undefined) payload.description = safeText(body.description);
  if (body.icon !== undefined) payload.icon = safeText(body.icon);
  if (body.benefits !== undefined) {
    payload.benefits = String(body.benefits)
      .split(/\n|,/)
      .map((item) => safeText(item))
      .filter(Boolean)
      .slice(0, 20);
  }
  if (body.ctaText !== undefined) payload.ctaText = safeText(body.ctaText, 'Get a Quote');
  if (file) payload.image = '/uploads/' + file.filename;
  return payload;
};

exports.getServices = async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: services });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load services' });
  }
};

exports.getServiceById = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid service id' });
    }
    const service = await Service.findById(req.params.id).lean();
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.status(200).json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load service' });
  }
};

exports.getServiceBySlug = async (req, res) => {
  try {
    const slug = normalizeSlug(req.params.slug);
    const service = await Service.findOne({ slug }).lean();
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.status(200).json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load service' });
  }
};

exports.createService = async (req, res) => {
  try {
    const payload = buildServicePayload(req.body, req.file);
    if (!payload.title || !payload.description) {
      return res.status(400).json({ success: false, message: 'Title and description are required' });
    }
    const existing = await Service.findOne({ slug: payload.slug });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Slug already exists' });
    }
    const service = await Service.create(payload);
    logAdminAction('create_service', req, 'service', service._id);
    res.status(201).json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to create service' });
  }
};

exports.updateService = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid service id' });
    }
    const payload = buildServicePayload(req.body, req.file);
    if (payload.slug) {
      const duplicate = await Service.findOne({ slug: payload.slug, _id: { $ne: req.params.id } });
      if (duplicate) {
        return res.status(400).json({ success: false, message: 'Slug already exists' });
      }
    }
    const service = await Service.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    logAdminAction('update_service', req, 'service', service._id);
    res.status(200).json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to update service' });
  }
};

exports.deleteService = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid service id' });
    }
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    logAdminAction('delete_service', req, 'service', service._id);
    res.status(200).json({ success: true, message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to delete service' });
  }
};
