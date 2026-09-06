const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Configure multer to save the uploaded database directly to a temporary location
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/'));
  },
  filename: function (req, file, cb) {
    cb(null, 'temp_restore.db');
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// GET /api/backup/export - Download the current database
router.get('/export', (req, res, next) => {
  try {
    const dbPath = path.resolve(__dirname, '../db/database.db');
    if (!fs.existsSync(dbPath)) {
      return res.status(404).json({ error: 'Database not found' });
    }
    
    res.download(dbPath, `ignis_backup_${new Date().toISOString().split('T')[0]}.db`);
  } catch (error) {
    next(error);
  }
});

// GET /api/backup/status - Get database modified time
router.get('/status', (req, res, next) => {
  try {
    const dbPath = path.resolve(__dirname, '../db/database.db');
    if (!fs.existsSync(dbPath)) {
      return res.status(404).json({ error: 'Database not found' });
    }
    
    const stats = fs.statSync(dbPath);
    res.json({ lastModified: stats.mtime });
  } catch (error) {
    next(error);
  }
});

// POST /api/backup/import - Replace the database and restart server
router.post('/import', upload.single('database'), (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No database file provided' });
    }

    const tempPath = req.file.path;
    const dbPath = path.resolve(__dirname, '../db/database.db');

    // Send success response BEFORE restarting the server
    res.json({ success: true, message: 'Database replaced. Server restarting...' });

    // Give the response a tiny bit of time to send, then replace DB and restart
    setTimeout(() => {
      try {
        // Copy the uploaded file over the existing database
        fs.copyFileSync(tempPath, dbPath);
        // Clean up temp file
        fs.unlinkSync(tempPath);
        
        console.log('✅ Database successfully restored from backup.');
        console.log('🔄 Triggering server restart...');
        
        // Touch index.js to trigger nodemon restart
        const indexPath = path.resolve(__dirname, '../index.js');
        const time = new Date();
        fs.utimesSync(indexPath, time, time);
      } catch (err) {
        console.error('❌ Failed to restore database:', err);
      }
    }, 1000);
    
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
});

module.exports = router;
