const mongoose = require('mongoose');

const sanitizeString = (value) => {
  if (typeof value !== 'string') return '';
  return value.trim();
};

const normalizeSlug = (value) => sanitizeString(value)
  .toLowerCase()
  .replace(/\s+/g, '-')
  .replace(/[^a-z0-9-]/g, '')
  .replace(/-+/g, '-');

const escapeRegExp = (value) => sanitizeString(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const validateObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const safeText = (value, fallback = '') => {
  const text = sanitizeString(value);
  if (!text) return fallback;
  return text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
};

const ALLOWED_HTML_TAGS = ['h1','h2','h3','h4','h5','h6','p','br','hr','ul','ol','li','strong','b','em','i','a','img','blockquote','pre','code','table','thead','tbody','tr','th','td','span','div','figure','figcaption'];

const keepHtml = (value, fallback = '') => {
  let text = sanitizeString(value);
  if (!text) return fallback;
  text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  text = text.replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, '');
  text = text.replace(/<object[^>]*>[\s\S]*?<\/object>/gi, '');
  text = text.replace(/<embed[^>]*\/?>/gi, '');
  text = text.replace(/on\w+="[^"]*"/gi, '');
  text = text.replace(/on\w+='[^']*'/gi, '');
  text = text.replace(/javascript:/gi, '');
  text = text.replace(/<([a-z][a-z0-9]*)\b[^>]*>/gi, (match, tag) => {
    if (ALLOWED_HTML_TAGS.includes(tag.toLowerCase())) return match.replace(/\s+on\w+(\s*=\s*"[^"]*")?/gi, '');
    return '';
  });
  return text.trim();
};

module.exports = {
  sanitizeString,
  normalizeSlug,
  escapeRegExp,
  validateObjectId,
  safeText,
  keepHtml
};
