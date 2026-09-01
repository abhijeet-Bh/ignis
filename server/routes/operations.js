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
    const { name, target_date, status } = req.body;
    const stmt = db.prepare('INSERT INTO operations (name, target_date, status) VALUES (?, ?, ?)');
    const info = stmt.run(name, target_date, status || 'Active');
    const newOp = db.prepare('SELECT * FROM operations WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(newOp);
  } catch (error) {
    next(error);
  }
});

// PUT /api/operations/:id - Update operation
router.put('/:id', (req, res, next) => {
  try {
    const { name, target_date, status } = req.body;
    const stmt = db.prepare('UPDATE operations SET name = ?, target_date = ?, status = ? WHERE id = ?');
    stmt.run(name, target_date, status, req.params.id);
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
