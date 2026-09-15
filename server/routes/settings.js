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
        INSERT INTO user_settings (id, name, title, base_currency, enable_company_logos, onboarding_completed, platforms_list, enable_global_tracker, streak_protection, global_rating, groq_api_key) 
        VALUES (1, 'Agent', 'Software Engineer', 'USD', 0, 0, '["LinkedIn", "GlassDoor", "CareerSite"]', 0, 1, 1, NULL)
      `).run();
      settings = db.prepare('SELECT * FROM user_settings WHERE id = 1').get();
    }
    
    if (settings && settings.platforms_list) {
      try {
        settings.platforms_list = JSON.parse(settings.platforms_list);
      } catch (e) {
        settings.platforms_list = ["LinkedIn", "GlassDoor", "CareerSite"];
      }
    }
    
    if (settings && settings.user_skills) {
      try {
        settings.user_skills = JSON.parse(settings.user_skills);
      } catch (e) {
        settings.user_skills = [];
      }
    }
    
    if (settings && settings.study_plan_durations) {
      try {
        settings.study_plan_durations = JSON.parse(settings.study_plan_durations);
      } catch (e) {
        settings.study_plan_durations = ['1W', '1M', '3M', '6M', '1Y', 'CUSTOM'];
      }
    }
    
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings - Update settings
router.put('/', upload.single('profile_picture'), (req, res, next) => {
  try {
    const { name, title, base_currency, enable_company_logos, onboarding_completed, platforms_list, enable_global_tracker, streak_protection, global_rating, user_experience, user_skills, study_plan_durations, study_plan_default_duration, study_plan_daily_goal_label, groq_api_key } = req.body;
    let updateQuery = 'UPDATE user_settings SET name = ?, title = ?, base_currency = ?, enable_company_logos = ?, onboarding_completed = ?, enable_global_tracker = ?, streak_protection = ?, global_rating = ?';
    let params = [
      name, 
      title, 
      base_currency, 
      enable_company_logos === 'true' || enable_company_logos === true || enable_company_logos === '1' || enable_company_logos === 1 ? 1 : 0, 
      onboarding_completed === 'true' || onboarding_completed === true || onboarding_completed === '1' || onboarding_completed === 1 ? 1 : 0,
      enable_global_tracker === 'true' || enable_global_tracker === true || enable_global_tracker === '1' || enable_global_tracker === 1 ? 1 : 0,
      streak_protection === 'true' || streak_protection === true || streak_protection === '1' || streak_protection === 1 || streak_protection === undefined ? 1 : 0,
      global_rating === 'true' || global_rating === true || global_rating === '1' || global_rating === 1 || global_rating === undefined ? 1 : 0
    ];

    if (user_experience !== undefined) {
      updateQuery += ', user_experience = ?';
      params.push(user_experience ? Number(user_experience) : null);
    }

    if (user_skills !== undefined) {
      updateQuery += ', user_skills = ?';
      params.push(typeof user_skills === 'string' ? user_skills : JSON.stringify(user_skills));
    }

    if (platforms_list !== undefined) {
      updateQuery += ', platforms_list = ?';
      params.push(typeof platforms_list === 'string' ? platforms_list : JSON.stringify(platforms_list));
    }

    if (study_plan_durations !== undefined) {
      updateQuery += ', study_plan_durations = ?';
      params.push(typeof study_plan_durations === 'string' ? study_plan_durations : JSON.stringify(study_plan_durations));
    }

    if (study_plan_default_duration !== undefined) {
      updateQuery += ', study_plan_default_duration = ?';
      params.push(study_plan_default_duration);
    }

    if (study_plan_daily_goal_label !== undefined) {
      updateQuery += ', study_plan_daily_goal_label = ?';
      params.push(study_plan_daily_goal_label);
    }

    if (groq_api_key !== undefined) {
      updateQuery += ', groq_api_key = ?';
      params.push(groq_api_key);
    }

    // If a new file was uploaded, update the picture path
    if (req.file) {
      updateQuery += ', profile_picture = ?';
      params.push(`/uploads/${req.file.filename}`);
    }

    updateQuery += ' WHERE id = 1';

    db.prepare(updateQuery).run(...params);
    const updatedSettings = db.prepare('SELECT * FROM user_settings WHERE id = 1').get();
    if (updatedSettings && updatedSettings.platforms_list) {
      try {
        updatedSettings.platforms_list = JSON.parse(updatedSettings.platforms_list);
      } catch (e) {
        updatedSettings.platforms_list = ["LinkedIn", "GlassDoor", "CareerSite"];
      }
    }
    if (updatedSettings && updatedSettings.user_skills) {
      try {
        updatedSettings.user_skills = JSON.parse(updatedSettings.user_skills);
      } catch (e) {
        updatedSettings.user_skills = [];
      }
    }
    if (updatedSettings && updatedSettings.study_plan_durations) {
      try {
        updatedSettings.study_plan_durations = JSON.parse(updatedSettings.study_plan_durations);
      } catch (e) {
        updatedSettings.study_plan_durations = ['1W', '1M', '3M', '6M', '1Y', 'CUSTOM'];
      }
    }
    res.json(updatedSettings);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
