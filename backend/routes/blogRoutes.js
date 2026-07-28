const express = require('express');
const router = express.Router();
const { getBlogs, getBlogBySlug, getBlogById, createBlog, updateBlog, deleteBlog } = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.get('/', getBlogs);
router.get('/slug/:slug', getBlogBySlug);
router.get('/:id', protect, getBlogById);
router.post('/', protect, upload.single('featuredImage'), createBlog);
router.put('/:id', protect, upload.single('featuredImage'), updateBlog);
router.delete('/:id', protect, deleteBlog);

module.exports = router;
