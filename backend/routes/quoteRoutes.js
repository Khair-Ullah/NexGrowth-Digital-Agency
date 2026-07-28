const express = require('express');
const router = express.Router();
const { createQuote, getQuotes, getQuotesCount, markAllViewed } = require('../controllers/quoteController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', createQuote);
router.get('/', protect, getQuotes);
router.get('/count', protect, getQuotesCount);
router.patch('/mark-all-viewed', protect, markAllViewed);

module.exports = router;
