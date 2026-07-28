const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { sanitizeString } = require('../utils/validation');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

exports.registerAdmin = async (req, res) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();
    const password = sanitizeString(req.body.password);

    if (!email || !password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'A valid email and password of at least 8 characters are required' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Admin already exists' });
    }

    const user = await User.create({ email, password, role: 'admin' });
    res.status(201).json({ success: true, token: generateToken(user._id) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to register admin' });
  }
};

exports.loginAdmin = async (req, res) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();
    const password = sanitizeString(req.body.password);

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({ success: true, token: generateToken(user._id) });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to sign in' });
  }
};
