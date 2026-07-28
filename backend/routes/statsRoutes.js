const express = require('express');
const router = express.Router();
const { getPublicStats, getAdminStats } = require('../controllers/statsController');
const { protect } = require('../middleware/authMiddleware');
const rateLimiter = require('../middleware/rateLimiter');

router.get('/public', rateLimiter({ windowMs: 60000, max: 30 }), getPublicStats);
router.get('/admin', protect, getAdminStats);

module.exports = router;
