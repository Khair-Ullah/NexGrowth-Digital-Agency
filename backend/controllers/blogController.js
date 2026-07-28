const Blog = require('../models/Blog');
const { logAdminAction } = require('../utils/logger');
const { validateObjectId, normalizeSlug, safeText, keepHtml } = require('../utils/validation');

const buildBlogPayload = (body, file) => {
  const payload = {};
  if (body.title !== undefined) payload.title = safeText(body.title, 'Untitled Blog');
  if (body.slug !== undefined) payload.slug = normalizeSlug(body.slug || payload.title);
  if (body.excerpt !== undefined) payload.excerpt = safeText(body.excerpt);
  if (body.content !== undefined) payload.content = keepHtml(body.content);
  if (body.author !== undefined) payload.author = safeText(body.author, 'Admin');
  if (file) payload.featuredImage = '/uploads/' + file.filename;
  return payload;
};

exports.getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: blogs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load blogs' });
  }
};

exports.getBlogById = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }
    const blog = await Blog.findById(req.params.id).lean();
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.status(200).json({ success: true, data: blog });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load blog' });
  }
};

exports.getBlogBySlug = async (req, res) => {
  try {
    const slug = normalizeSlug(req.params.slug);
    const blog = await Blog.findOne({ slug }).lean();
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.status(200).json({ success: true, data: blog });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load blog' });
  }
};

exports.createBlog = async (req, res) => {
  try {
    const payload = buildBlogPayload(req.body, req.file);
    if (!payload.title || !payload.excerpt || !payload.content) {
      return res.status(400).json({ success: false, message: 'Title, excerpt and content are required' });
    }
    const existing = await Blog.findOne({ slug: payload.slug });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Slug already exists' });
    }
    const blog = await Blog.create(payload);
    logAdminAction('create_blog', req, 'blog', blog._id);
    res.status(201).json({ success: true, data: blog });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to create blog' });
  }
};

exports.updateBlog = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }
    const payload = buildBlogPayload(req.body, req.file);
    if (payload.slug) {
      const duplicate = await Blog.findOne({ slug: payload.slug, _id: { $ne: req.params.id } });
      if (duplicate) {
        return res.status(400).json({ success: false, message: 'Slug already exists' });
      }
    }
    const blog = await Blog.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    logAdminAction('update_blog', req, 'blog', blog._id);
    res.status(200).json({ success: true, data: blog });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to update blog' });
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    logAdminAction('delete_blog', req, 'blog', blog._id);
    res.status(200).json({ success: true, message: 'Blog deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to delete blog' });
  }
};
