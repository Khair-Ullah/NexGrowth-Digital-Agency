const express = require('express');
const router = express.Router();
const { getPortfolios, getPortfolioById, createPortfolio, updatePortfolio, deletePortfolio } = require('../controllers/portfolioController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.get('/', getPortfolios);
router.get('/:id', getPortfolioById);
router.post('/', protect, upload.single('projectImage'), createPortfolio);
router.put('/:id', protect, upload.single('projectImage'), updatePortfolio);
router.delete('/:id', protect, deletePortfolio);

module.exports = router;
