const express = require('express');
const router = express.Router();
const db = require('../db/database');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// GET /api/settings - Get settings
router.get('/', (req, res, next) => {
  try {
    let settings = db.prepare('SELECT * FROM user_settings WHERE id = 1').get();
    
    // Create default if none exists
    if (!settings) {
      db.prepare(`
        INSERT INTO user_settings (id, name, title, base_currency, enable_company_logos, onboarding_completed) 
        VALUES (1, 'Agent', 'Software Engineer', 'USD', 0, 0)
      `).run();
      settings = db.prepare('SELECT * FROM user_settings WHERE id = 1').get();
    }
    
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings - Update settings
router.put('/', upload.single('profile_picture'), (req, res, next) => {
  try {
    const { name, title, base_currency, enable_company_logos, onboarding_completed } = req.body;
    let updateQuery = 'UPDATE user_settings SET name = ?, title = ?, base_currency = ?, enable_company_logos = ?, onboarding_completed = ? WHERE id = 1';
    let params = [name, title, base_currency, enable_company_logos === 'true' || enable_company_logos === true ? 1 : 0, onboarding_completed === 'true' || onboarding_completed === true ? 1 : 0];

    // If a new file was uploaded, update the picture path
    if (req.file) {
      updateQuery = 'UPDATE user_settings SET name = ?, title = ?, base_currency = ?, enable_company_logos = ?, onboarding_completed = ?, profile_picture = ? WHERE id = 1';
      params.push(`/uploads/${req.file.filename}`);
    }

    db.prepare(updateQuery).run(...params);
    const updatedSettings = db.prepare('SELECT * FROM user_settings WHERE id = 1').get();
    res.json(updatedSettings);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
