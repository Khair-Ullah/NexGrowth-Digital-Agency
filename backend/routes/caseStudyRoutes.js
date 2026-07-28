const express = require('express');
const router = express.Router();
const { getCaseStudies, getCaseStudyById, createCaseStudy, updateCaseStudy, deleteCaseStudy } = require('../controllers/caseStudyController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.get('/', getCaseStudies);
router.get('/:id', getCaseStudyById);
router.post('/', protect, upload.single('image'), createCaseStudy);
router.put('/:id', protect, upload.single('image'), updateCaseStudy);
router.delete('/:id', protect, deleteCaseStudy);

module.exports = router;
