const express = require('express');
const router = express.Router();
const { sendEmailToLead } = require('../controllers/emailController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, sendEmailToLead);

module.exports = router;
