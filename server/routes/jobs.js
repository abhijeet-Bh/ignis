const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/jobs - List all jobs
router.get('/', (req, res, next) => {
  try {
    const { status, priority, type, search } = req.query;
    
    let query = 'SELECT * FROM jobs WHERE 1=1';
    const params = [];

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

// GET /api/jobs/stats - Get aggregate stats
router.get('/stats', (req, res, next) => {
  try {
    const byStatus = db.prepare('SELECT status, COUNT(*) as count FROM jobs GROUP BY status').all();
    const byPriority = db.prepare('SELECT priority, COUNT(*) as count FROM jobs GROUP BY priority').all();
    
    // Total jobs
    const totalRow = db.prepare('SELECT COUNT(*) as count FROM jobs').get();
    
    res.json({
      total: totalRow.count,
      byStatus,
      byPriority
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
router.post('/', (req, res, next) => {
  try {
    const { company, role, status, location, job_type, salary_min, salary_max, salary_type, url, notes, priority, applied_at, deadline } = req.body;
    
    const stmt = db.prepare(`
      INSERT INTO jobs (company, role, status, location, job_type, salary_min, salary_max, salary_type, url, notes, priority, applied_at, deadline)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const info = stmt.run(
      company, role, status || 'Wishlist', location, job_type, salary_min, salary_max, salary_type || 'Range', url, notes, priority || 'Medium', applied_at, deadline
    );
    
    const newJob = db.prepare('SELECT * FROM jobs WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(newJob);
  } catch (error) {
    next(error);
  }
});

// PUT /api/jobs/:id - Update job
router.put('/:id', (req, res, next) => {
  try {
    const id = req.params.id;
    const existing = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const body = req.body;
    
    // Dynamically build update query based on provided fields
    const updates = [];
    const params = [];
    
    const fields = ['company', 'role', 'status', 'location', 'job_type', 'salary_min', 'salary_max', 'salary_type', 'url', 'notes', 'priority', 'applied_at', 'deadline'];
    
    for (const field of fields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = ?`);
        params.push(body[field]);
      }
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
