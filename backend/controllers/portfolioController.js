const Portfolio = require('../models/Portfolio');
const { logAdminAction } = require('../utils/logger');
const { validateObjectId, safeText } = require('../utils/validation');

const buildPortfolioPayload = (body, file) => {
  const payload = {};
  if (body.title !== undefined) payload.title = safeText(body.title, 'Untitled Project');
  if (body.clientName !== undefined) payload.clientName = safeText(body.clientName, 'Client');
  if (body.industry !== undefined) payload.industry = safeText(body.industry);
  if (body.category !== undefined) payload.category = safeText(body.category);
  if (body.description !== undefined) payload.description = safeText(body.description);
  if (body.results !== undefined) payload.results = safeText(body.results);
  if (body.liveUrl !== undefined) payload.liveUrl = safeText(body.liveUrl);
  if (file) payload.projectImage = '/uploads/' + file.filename;
  return payload;
};

exports.getPortfolios = async (req, res) => {
  try {
    const portfolios = await Portfolio.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: portfolios });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load portfolio items' });
  }
};

exports.getPortfolioById = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid portfolio id' });
    }
    const portfolio = await Portfolio.findById(req.params.id).lean();
    if (!portfolio) return res.status(404).json({ success: false, message: 'Portfolio not found' });
    res.status(200).json({ success: true, data: portfolio });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load portfolio item' });
  }
};

exports.createPortfolio = async (req, res) => {
  try {
    const payload = buildPortfolioPayload(req.body, req.file);
    if (!payload.title || !payload.clientName || !payload.description) {
      return res.status(400).json({ success: false, message: 'Title, client name and description are required' });
    }
    const portfolio = await Portfolio.create(payload);
    logAdminAction('create_portfolio', req, 'portfolio', portfolio._id);
    res.status(201).json({ success: true, data: portfolio });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to create portfolio item' });
  }
};

exports.updatePortfolio = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid portfolio id' });
    }
    const payload = buildPortfolioPayload(req.body, req.file);
    const portfolio = await Portfolio.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!portfolio) return res.status(404).json({ success: false, message: 'Portfolio not found' });
    logAdminAction('update_portfolio', req, 'portfolio', portfolio._id);
    res.status(200).json({ success: true, data: portfolio });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to update portfolio item' });
  }
};

exports.deletePortfolio = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid portfolio id' });
    }
    const portfolio = await Portfolio.findByIdAndDelete(req.params.id);
    if (!portfolio) return res.status(404).json({ success: false, message: 'Portfolio not found' });
    logAdminAction('delete_portfolio', req, 'portfolio', portfolio._id);
    res.status(200).json({ success: true, message: 'Portfolio deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to delete portfolio item' });
  }
};
