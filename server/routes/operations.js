const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/operations - List all operations
router.get('/', (req, res, next) => {
  try {
    const operations = db.prepare('SELECT * FROM operations ORDER BY created_at DESC').all();
    res.json(operations);
  } catch (error) {
    next(error);
  }
});

// GET /api/operations/:id - Get single operation
router.get('/:id', (req, res, next) => {
  try {
    const operation = db.prepare('SELECT * FROM operations WHERE id = ?').get(req.params.id);
    if (!operation) return res.status(404).json({ error: 'Operation not found' });
    res.json(operation);
  } catch (error) {
    next(error);
  }
});

// POST /api/operations - Create operation
router.post('/', (req, res, next) => {
  try {
    const { name, target_date, status, created_at } = req.body;
    const stmt = db.prepare('INSERT INTO operations (name, target_date, status, created_at) VALUES (?, ?, ?, ?)');
    const info = stmt.run(name, target_date, status || 'Active', created_at || new Date().toISOString());
    const newOp = db.prepare('SELECT * FROM operations WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(newOp);
  } catch (error) {
    next(error);
  }
});

// PUT /api/operations/:id - Update operation
router.put('/:id', (req, res, next) => {
  try {
    const { name, target_date, status, created_at } = req.body;
    
    const existingOp = db.prepare('SELECT * FROM operations WHERE id = ?').get(req.params.id);
    if (!existingOp) return res.status(404).json({ error: 'Operation not found' });

    let target_date_changes = existingOp.target_date_changes || 0;
    let created_at_changes = existingOp.created_at_changes || 0;
    
    // If target date is changing
    if (existingOp.target_date !== target_date) {
      if (target_date_changes >= 3) {
        return res.status(400).json({ error: 'Target date can only be changed up to 3 times in total.' });
      }
      target_date_changes += 1;
    }

    // If start date (created_at) is changing
    if (created_at && new Date(existingOp.created_at).getTime() !== new Date(created_at).getTime()) {
      if (created_at_changes >= 3) {
        return res.status(400).json({ error: 'Start date can only be changed up to 3 times in total.' });
      }
      created_at_changes += 1;
    }

    const final_created_at = created_at || existingOp.created_at;

    const stmt = db.prepare('UPDATE operations SET name = ?, target_date = ?, target_date_changes = ?, created_at = ?, created_at_changes = ?, status = ? WHERE id = ?');
    stmt.run(name, target_date, target_date_changes, final_created_at, created_at_changes, status, req.params.id);
    
    const updatedOp = db.prepare('SELECT * FROM operations WHERE id = ?').get(req.params.id);
    res.json(updatedOp);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/operations/:id - Delete operation
router.delete('/:id', (req, res, next) => {
  try {
    // Delete all jobs linked to this operation first (cascade)
    db.prepare('DELETE FROM jobs WHERE operation_id = ?').run(req.params.id);
    // Delete operation
    const info = db.prepare('DELETE FROM operations WHERE id = ?').run(req.params.id);
    if (info.changes === 0) return res.status(404).json({ error: 'Operation not found' });
    res.json({ success: true, message: 'Operation deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
