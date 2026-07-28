const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { RecaptchaEnterpriseServiceClient } = require('@google-cloud/recaptcha-enterprise');
const { createLead, getLeads, getLeadsCount, markAllViewed, updateLeadStatus, deleteLead } = require('../controllers/leadController');
const { protect } = require('../middleware/authMiddleware');

const leadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many leads submitted from this IP. Please try again later.' }
});

const verifyCaptcha = async (req, res, next) => {
  try {
    const recaptchaToken = req.body['g-recaptcha-response'];
    if (!recaptchaToken) {
      return res.status(400).json({ success: false, message: 'Missing CAPTCHA verification.' });
    }

    const projectId = process.env.GCP_PROJECT_ID;
    const apiKey = process.env.GCP_API_KEY;
    const siteKey = '6Ld_0UUtAAAAAEp6HINTuMneIZwlrL0hPTCVlHvs';

    if (!projectId || !apiKey) {
      return res.status(500).json({ success: false, message: 'Server configuration error.' });
    }

    const client = new RecaptchaEnterpriseServiceClient({ apiKey, projectId });
    const projectPath = client.projectPath(projectId);

    const [response] = await client.createAssessment({
      assessment: { event: { token: recaptchaToken, siteKey } },
      parent: projectPath
    });

    if (!response.tokenProperties.valid) {
      return res.status(403).json({ success: false, message: 'Invalid CAPTCHA token.' });
    }

    const score = response.riskAnalysis.score;
    if (score < 0.2) {
      return res.status(403).json({ success: false, message: 'CAPTCHA verification failed. Bot detected.' });
    }

    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'CAPTCHA verification failed. Please try again.' });
  }
};

router.post('/', leadLimiter, verifyCaptcha, createLead);
router.get('/', protect, getLeads);
router.get('/count', protect, getLeadsCount);
router.patch('/mark-all-viewed', protect, markAllViewed);
router.put('/:id', protect, updateLeadStatus);
router.delete('/:id', protect, deleteLead);

module.exports = router;
