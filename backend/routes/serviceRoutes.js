const express = require('express');
const router = express.Router();
const { getServices, getServiceBySlug, getServiceById, createService, updateService, deleteService } = require('../controllers/serviceController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.get('/', getServices);
router.get('/slug/:slug', getServiceBySlug);
router.get('/:id', getServiceById);
router.post('/', protect, upload.single('image'), createService);
router.put('/:id', protect, upload.single('image'), updateService);
router.delete('/:id', protect, deleteService);

module.exports = router;
