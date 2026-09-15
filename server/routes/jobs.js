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
    cb(null, 'logo-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Helper for parsing FormData fields that might be strings
const parseFormData = (body) => {
  return {
    ...body,
    salary_min: body.salary_min && body.salary_min !== 'null' ? parseInt(body.salary_min) : null,
    salary_max: body.salary_max && body.salary_max !== 'null' ? parseInt(body.salary_max) : null,
    // handle 'null' string sent via FormData for optional fields
    applied_at: body.applied_at && body.applied_at !== 'null' ? body.applied_at : null,
    deadline: body.deadline && body.deadline !== 'null' ? body.deadline : null,
  };
};

// GET /api/jobs - List all jobs (filter by operation_id)
router.get('/', (req, res, next) => {
  try {
    const { status, priority, type, search, operation_id } = req.query;
    
    let query = 'SELECT * FROM jobs WHERE 1=1';
    const params = [];

    if (operation_id) {
      query += ' AND operation_id = ?';
      params.push(operation_id);
    }

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    if (priority) {
      query += ' AND priority = ?';
      params.push(priority);
    }
    if (type) {
      query += ' AND job_type = ?';
      params.push(type);
    }
    if (search) {
      query += ' AND (company LIKE ? OR role LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC';

    const jobs = db.prepare(query).all(...params);
    res.json(jobs);
  } catch (error) {
    next(error);
  }
});

// GET /api/jobs/logos - Get list of uploaded logos for Ignis Library
router.get('/logos', (req, res, next) => {
  try {
    const logos = db.prepare("SELECT DISTINCT company_logo FROM jobs WHERE company_logo IS NOT NULL AND company_logo != ''").all();
    res.json(logos.map(l => l.company_logo));
  } catch (error) {
    next(error);
  }
});

// GET /api/jobs/stats - Get aggregate stats
router.get('/stats', (req, res, next) => {
  try {
    const { operation_id } = req.query;
    let byStatus, byPriority, totalRow, applicationsTimeline, referralStats;

    if (operation_id) {
      byStatus = db.prepare('SELECT status, COUNT(*) as count FROM jobs WHERE operation_id = ? GROUP BY status').all(operation_id);
      byPriority = db.prepare('SELECT priority, COUNT(*) as count FROM jobs WHERE operation_id = ? GROUP BY priority').all(operation_id);
      totalRow = db.prepare('SELECT COUNT(*) as count FROM jobs WHERE operation_id = ?').get(operation_id);
      
      applicationsTimeline = db.prepare(`
        SELECT applied_at as date, COUNT(*) as count 
        FROM jobs 
        WHERE operation_id = ? AND applied_at IS NOT NULL 
        GROUP BY applied_at 
        ORDER BY applied_at ASC
      `).all(operation_id);

      referralStats = db.prepare(`
        SELECT application_type, COUNT(*) as count 
        FROM jobs 
        WHERE operation_id = ? 
        GROUP BY application_type
      `).all(operation_id);

    } else {
      byStatus = db.prepare('SELECT status, COUNT(*) as count FROM jobs GROUP BY status').all();
      byPriority = db.prepare('SELECT priority, COUNT(*) as count FROM jobs GROUP BY priority').all();
      totalRow = db.prepare('SELECT COUNT(*) as count FROM jobs').get();
      
      applicationsTimeline = db.prepare(`
        SELECT applied_at as date, COUNT(*) as count 
        FROM jobs 
        WHERE applied_at IS NOT NULL 
        GROUP BY applied_at 
        ORDER BY applied_at ASC
      `).all();

      referralStats = db.prepare(`
        SELECT application_type, COUNT(*) as count 
        FROM jobs 
        GROUP BY application_type
      `).all();
    }
    
    res.json({
      total: totalRow.count,
      byStatus,
      byPriority,
      applicationsTimeline,
      referralStats
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/jobs/:id - Get single job
router.get('/:id', (req, res, next) => {
  try {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json(job);
  } catch (error) {
    next(error);
  }
});

// POST /api/jobs - Create job
router.post('/', upload.single('company_logo_file'), (req, res, next) => {
  try {
    const parsedBody = parseFormData(req.body);
    const { company, role, status, location, job_type, salary_min, salary_max, salary_type, currency, url, notes, priority, applied_at, deadline, operation_id, application_type, referrer_name, platform, job_id, experience_min, experience_max, skills, confidence, company_logo } = parsedBody;
    
    // If a new file is uploaded, use it. Otherwise, check if an existing logo string was provided.
    const finalLogo = req.file ? `/uploads/${req.file.filename}` : (company_logo || null);

    const stmt = db.prepare(`
      INSERT INTO jobs (company, role, status, location, job_type, salary_min, salary_max, salary_type, currency, company_logo, url, notes, priority, applied_at, deadline, operation_id, application_type, referrer_name, platform, job_id, experience_min, experience_max, skills, confidence)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const info = stmt.run(
      company, role, status || 'Wishlist', location, job_type, salary_min, salary_max, salary_type || 'Range', currency || 'USD', finalLogo, url, notes, priority || 'Medium', applied_at, deadline, operation_id || 1, application_type || 'Normal', referrer_name, platform || 'LinkedIn', job_id || null, experience_min || null, experience_max || null, Array.isArray(skills) ? JSON.stringify(skills) : (skills || '[]'), confidence || 0
    );
    
    const newJob = db.prepare('SELECT * FROM jobs WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(newJob);
  } catch (error) {
    next(error);
  }
});

// PUT /api/jobs/:id - Update job
router.put('/:id', upload.single('company_logo_file'), (req, res, next) => {
  try {
    const id = req.params.id;
    const existing = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const parsedBody = parseFormData(req.body);
    
    // Dynamically build update query based on provided fields
    const updates = [];
    const params = [];
    
    const fields = ['company', 'role', 'status', 'location', 'job_type', 'salary_min', 'salary_max', 'salary_type', 'currency', 'url', 'notes', 'priority', 'applied_at', 'deadline', 'operation_id', 'application_type', 'referrer_name', 'platform', 'job_id', 'experience_min', 'experience_max', 'confidence', 'ats_score', 'ats_keywords_matched', 'ats_keywords_missing', 'ats_scanned_at'];
    
    for (const field of fields) {
      if (parsedBody[field] !== undefined) {
        updates.push(`${field} = ?`);
        params.push(parsedBody[field]);
      }
    }

    if (parsedBody.skills !== undefined) {
      updates.push('skills = ?');
      params.push(Array.isArray(parsedBody.skills) ? JSON.stringify(parsedBody.skills) : parsedBody.skills);
    }

    if (req.file) {
      updates.push('company_logo = ?');
      params.push(`/uploads/${req.file.filename}`);
    } else if (parsedBody.company_logo !== undefined) {
      updates.push('company_logo = ?');
      params.push(parsedBody.company_logo);
    }
    
    if (updates.length === 0) {
      return res.json(existing);
    }
    
    updates.push("updated_at = datetime('now')");
    params.push(id);
    
    const query = `UPDATE jobs SET ${updates.join(', ')} WHERE id = ?`;
    db.prepare(query).run(...params);
    
    const updatedJob = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id);
    res.json(updatedJob);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/jobs/:id - Delete job
router.delete('/:id', (req, res, next) => {
  try {
    const info = db.prepare('DELETE FROM jobs WHERE id = ?').run(req.params.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json({ success: true, message: 'Job deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
