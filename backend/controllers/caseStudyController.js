const CaseStudy = require('../models/CaseStudy');
const { validateObjectId } = require('../utils/validation');

exports.getCaseStudies = async (req, res) => {
  try {
    const studies = await CaseStudy.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: studies });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load case studies' });
  }
};

exports.getCaseStudyById = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid case study id' });
    }
    const study = await CaseStudy.findById(req.params.id).lean();
    if (!study) return res.status(404).json({ success: false, message: 'Case study not found' });
    res.status(200).json({ success: true, data: study });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load case study' });
  }
};

exports.createCaseStudy = async (req, res) => {
  try {
    const data = req.body;
    if (req.file) data.image = '/uploads/' + req.file.filename;
    const study = await CaseStudy.create(data);
    res.status(201).json({ success: true, data: study });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to create case study' });
  }
};

exports.updateCaseStudy = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid case study id' });
    }
    const data = req.body;
    if (req.file) data.image = '/uploads/' + req.file.filename;
    const study = await CaseStudy.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!study) return res.status(404).json({ success: false, message: 'Case study not found' });
    res.status(200).json({ success: true, data: study });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to update case study' });
  }
};

exports.deleteCaseStudy = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid case study id' });
    }
    const study = await CaseStudy.findByIdAndDelete(req.params.id);
    if (!study) return res.status(404).json({ success: false, message: 'Case study not found' });
    res.status(200).json({ success: true, message: 'Case study deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to delete case study' });
  }
};
