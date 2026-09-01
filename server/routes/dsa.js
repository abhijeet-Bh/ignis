const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Helper to parse JSON category field
const parseEntry = (entry) => {
  if (!entry) return null;
  try {
    entry.category = entry.category ? JSON.parse(entry.category) : [];
  } catch {
    entry.category = [];
  }
  return entry;
};

// GET /api/dsa — list all entries, filterable
router.get('/', (req, res, next) => {
  try {
    const { type, operation_id, difficulty, status } = req.query;
    let query = 'SELECT * FROM dsa_entries WHERE 1=1';
    const params = [];

    if (type) { query += ' AND type = ?'; params.push(type); }
    if (operation_id) { query += ' AND operation_id = ?'; params.push(Number(operation_id)); }
    if (difficulty) { query += ' AND difficulty = ?'; params.push(difficulty); }
    if (status) { query += ' AND status = ?'; params.push(status); }

    query += ' ORDER BY created_at DESC';

    const entries = db.prepare(query).all(...params).map(parseEntry);
    res.json(entries);
  } catch (error) {
    next(error);
  }
});

// GET /api/dsa/stats — aggregate stats
router.get('/stats', (req, res, next) => {
  try {
    const { operation_id } = req.query;
    let filter = operation_id ? `WHERE operation_id = ${Number(operation_id)}` : '';

    const total = db.prepare(`SELECT COUNT(*) as count FROM dsa_entries ${filter}`).get();
    const dsaTotal = db.prepare(`SELECT COUNT(*) as count FROM dsa_entries ${filter ? filter + ' AND' : 'WHERE'} type = 'DSA' AND status = 'Solved'`).get();
    const thisWeek = db.prepare(`SELECT COUNT(*) as count FROM dsa_entries ${filter ? filter + ' AND' : 'WHERE'} solved_at >= date('now', '-7 days')`).get();
    const avgRating = db.prepare(`SELECT AVG(rating) as avg FROM dsa_entries ${filter ? filter + ' AND' : 'WHERE'} rating > 0 AND type = 'DSA'`).get();

    // Get solved_at dates for streak calculation
    const dates = db.prepare(`SELECT DISTINCT date(solved_at) as day FROM dsa_entries ${filter ? filter + ' AND' : 'WHERE'} solved_at IS NOT NULL AND solved_at != '' ORDER BY day DESC`).all();

    // Calculate streak (consecutive days from today)
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < dates.length; i++) {
      const d = new Date(dates[i].day);
      d.setHours(0, 0, 0, 0);
      const expected = new Date(today);
      expected.setDate(today.getDate() - i);
      if (d.getTime() === expected.getTime()) {
        streak++;
      } else {
        break;
      }
    }

    // Activity heatmap data — last 365 days
    const activity = db.prepare(`
      SELECT date(solved_at) as day, COUNT(*) as count 
      FROM dsa_entries 
      ${filter ? filter + ' AND' : 'WHERE'} solved_at IS NOT NULL AND solved_at != ''
        AND solved_at >= date('now', '-365 days')
      GROUP BY date(solved_at)
    `).all();

    res.json({
      total: total.count,
      dsa_solved: dsaTotal.count,
      this_week: thisWeek.count,
      streak,
      avg_rating: avgRating.avg ? Number(avgRating.avg).toFixed(1) : '0.0',
      activity
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/dsa — create entry
router.post('/', (req, res, next) => {
  try {
    const {
      title, type, platform, difficulty, category, status,
      approach, time_complexity, space_complexity, url, rating,
      resource_type, notes, key_learnings, solved_at, operation_id
    } = req.body;

    const stmt = db.prepare(`
      INSERT INTO dsa_entries 
        (title, type, platform, difficulty, category, status, approach, time_complexity, space_complexity, url, rating, resource_type, notes, key_learnings, solved_at, operation_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = stmt.run(
      title,
      type || 'DSA',
      platform || null,
      difficulty || null,
      Array.isArray(category) ? JSON.stringify(category) : (category || '[]'),
      status || 'Solved',
      approach || null,
      time_complexity || null,
      space_complexity || null,
      url || null,
      rating ? Number(rating) : 0,
      resource_type || null,
      notes || null,
      key_learnings || null,
      solved_at || null,
      operation_id ? Number(operation_id) : null
    );

    const entry = parseEntry(db.prepare('SELECT * FROM dsa_entries WHERE id = ?').get(info.lastInsertRowid));
    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

// PUT /api/dsa/:id — update entry
router.put('/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title, type, platform, difficulty, category, status,
      approach, time_complexity, space_complexity, url, rating,
      resource_type, notes, key_learnings, solved_at, operation_id
    } = req.body;

    db.prepare(`
      UPDATE dsa_entries SET
        title = ?, type = ?, platform = ?, difficulty = ?, category = ?, status = ?,
        approach = ?, time_complexity = ?, space_complexity = ?, url = ?, rating = ?,
        resource_type = ?, notes = ?, key_learnings = ?, solved_at = ?, operation_id = ?
      WHERE id = ?
    `).run(
      title,
      type || 'DSA',
      platform || null,
      difficulty || null,
      Array.isArray(category) ? JSON.stringify(category) : (category || '[]'),
      status || 'Solved',
      approach || null,
      time_complexity || null,
      space_complexity || null,
      url || null,
      rating ? Number(rating) : 0,
      resource_type || null,
      notes || null,
      key_learnings || null,
      solved_at || null,
      operation_id ? Number(operation_id) : null,
      id
    );

    const entry = parseEntry(db.prepare('SELECT * FROM dsa_entries WHERE id = ?').get(id));
    res.json(entry);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/dsa/:id
router.delete('/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM dsa_entries WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
