const multer = require('multer');
const path = require('path');

// 1. Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // BEST PRACTICE: Absolute path ensures it ALWAYS finds the folder
    cb(null, path.join(__dirname, '../uploads')); 
  },
  filename: (req, file, cb) => {
    // BEST PRACTICE: Avoids file name collisions
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

// 2. File filter (Only allow images)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only images are allowed'), false);
  }
};

// 3. Apply multer with limits (Max 5MB)
const upload = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB max size
});

module.exports = upload;