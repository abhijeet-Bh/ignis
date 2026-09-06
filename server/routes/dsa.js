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
    cb(null, 'dsa-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit for solution pics
});

// Helper for parsing JSON from FormData fields
const parseFormData = (body) => {
  let category = body.category;
  if (typeof category === 'string' && category.startsWith('[')) {
    try { category = JSON.parse(category); } catch (e) { category = []; }
  }
  let plan_ids = body.plan_ids;
  if (typeof plan_ids === 'string' && plan_ids.startsWith('[')) {
    try { plan_ids = JSON.parse(plan_ids); } catch (e) { plan_ids = []; }
  }
  return {
    ...body,
    category,
    plan_ids
  };
};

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
    
    // Fetch plan_ids for all entries
    if (entries.length > 0) {
      const entryIds = entries.map(e => e.id);
      const placeholders = entryIds.map(() => '?').join(',');
      const links = db.prepare(`SELECT plan_id, dsa_id FROM study_plan_dsa WHERE dsa_id IN (${placeholders})`).all(...entryIds);
      const linkMap = {};
      links.forEach(l => {
        if (!linkMap[l.dsa_id]) linkMap[l.dsa_id] = [];
        linkMap[l.dsa_id].push(l.plan_id);
      });
      entries.forEach(e => {
        e.plan_ids = linkMap[e.id] || [];
      });
    }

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

    // Fetch streak_protection and global_rating setting
    const settings = db.prepare('SELECT streak_protection, global_rating FROM user_settings WHERE id = 1').get() || { streak_protection: 1, global_rating: 1 };
    const streakProtection = settings.streak_protection;
    const globalRating = settings.global_rating;

    const total = db.prepare(`SELECT COUNT(*) as count FROM dsa_entries ${filter}`).get();
    const dsaTotal = db.prepare(`SELECT COUNT(*) as count FROM dsa_entries ${filter ? filter + ' AND' : 'WHERE'} type = 'DSA' AND status = 'Solved'`).get();
    const thisWeek = db.prepare(`SELECT COUNT(*) as count FROM dsa_entries ${filter ? filter + ' AND' : 'WHERE'} date(solved_at, 'localtime') >= date('now', 'localtime', '-7 days')`).get();
    
    let avgRatingQuery = `SELECT AVG(rating) as avg FROM dsa_entries ${filter ? filter + ' AND' : 'WHERE'} rating > 0`;
    if (!globalRating) {
      avgRatingQuery += ` AND type = 'DSA'`;
    }
    const avgRating = db.prepare(avgRatingQuery).get();

    // Get solved_at dates for streak calculation
    let datesQuery = `SELECT DISTINCT date(solved_at, 'localtime') as day FROM dsa_entries ${filter ? filter + ' AND' : 'WHERE'} solved_at IS NOT NULL AND solved_at != ''`;
    if (streakProtection) {
      datesQuery += ` AND date(solved_at, 'localtime') = date(created_at, 'localtime')`;
    }
    datesQuery += ` ORDER BY day DESC`;
    const dates = db.prepare(datesQuery).all();

    // Calculate streak (consecutive days from today or yesterday)
    let streak = 0;
    let streakAtRisk = false;
    
    if (dates.length > 0) {
      const getLocalYYYYMMDD = (d) => {
        const offset = d.getTimezoneOffset() * 60000;
        return new Date(d.getTime() - offset).toISOString().split('T')[0];
      };

      const todayStr = getLocalYYYYMMDD(new Date());
      let yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = getLocalYYYYMMDD(yesterday);

      if (dates[0].day === todayStr) {
        streakAtRisk = false;
      } else if (dates[0].day === yesterdayStr) {
        streakAtRisk = true;
      }

      if (dates[0].day === todayStr || dates[0].day === yesterdayStr) {
        let expected = new Date(dates[0].day + "T00:00:00");
        for (let i = 0; i < dates.length; i++) {
          const d = new Date(dates[i].day + "T00:00:00");
          if (d.getTime() === expected.getTime()) {
            streak++;
            expected.setDate(expected.getDate() - 1); // Move to the previous day
          } else {
            break;
          }
        }
      }
    }

    // Activity heatmap data — last 365 days
    const activity = db.prepare(`
      SELECT date(solved_at, 'localtime') as day, COUNT(*) as count 
      FROM dsa_entries 
      ${filter ? filter + ' AND' : 'WHERE'} solved_at IS NOT NULL AND solved_at != ''
        AND date(solved_at, 'localtime') >= date('now', 'localtime', '-365 days')
      GROUP BY date(solved_at, 'localtime')
    `).all();

    // Learning timeline data for charts (raw date strings)
    const learningTimeline = db.prepare(`
      SELECT solved_at as date, COUNT(*) as count 
      FROM dsa_entries 
      ${filter ? filter + ' AND' : 'WHERE'} solved_at IS NOT NULL AND solved_at != ''
      GROUP BY solved_at 
      ORDER BY solved_at ASC
    `).all();

    // Type breakdown for current month
    const typeBreakdown = db.prepare(`
      SELECT type as name, COUNT(*) as value
      FROM dsa_entries
      ${filter ? filter + ' AND' : 'WHERE'} solved_at IS NOT NULL AND solved_at != ''
        AND date(solved_at, 'localtime') >= date('now', 'localtime', 'start of month')
      GROUP BY type
    `).all();

    res.json({
      total: total.count,
      dsa_solved: dsaTotal.count,
      this_week: thisWeek.count,
      avg_rating: avgRating.avg ? Number(avgRating.avg).toFixed(1) : '0.0',
      streak,
      streak_at_risk: streakAtRisk,
      activity,
      learningTimeline,
      typeBreakdown
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/dsa — create entry
router.post('/', upload.single('solution_pic'), (req, res, next) => {
  try {
    const body = parseFormData(req.body);
    const {
      title, type, platform, difficulty, category, status,
      approach, time_complexity, space_complexity, url, rating,
      resource_type, notes, key_learnings, video_url, problem_description,
      test_cases, solved_at, operation_id
    } = body;
    
    const solution_pic = req.file ? `/uploads/${req.file.filename}` : null;

    const stmt = db.prepare(`
      INSERT INTO dsa_entries 
        (title, type, platform, difficulty, category, status, approach, time_complexity, space_complexity, url, rating, resource_type, notes, key_learnings, video_url, problem_description, test_cases, solution_pic, solved_at, operation_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      video_url || null,
      problem_description || null,
      test_cases || null,
      solution_pic,
      solved_at || null,
      operation_id ? Number(operation_id) : null
    );

    const dsaId = info.lastInsertRowid;

    if (Array.isArray(body.plan_ids)) {
      const insertLink = db.prepare('INSERT INTO study_plan_dsa (plan_id, dsa_id) VALUES (?, ?)');
      const insertLinks = db.transaction((planIds) => {
        for (const pid of planIds) {
          insertLink.run(pid, dsaId);
        }
      });
      insertLinks(body.plan_ids);
    }

    const entry = parseEntry(db.prepare('SELECT * FROM dsa_entries WHERE id = ?').get(dsaId));
    entry.plan_ids = body.plan_ids || [];
    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

// PUT /api/dsa/:id — update entry
router.put('/:id', upload.single('solution_pic'), (req, res, next) => {
  try {
    const { id } = req.params;
    const body = parseFormData(req.body);
    const {
      title, type, platform, difficulty, category, status,
      approach, time_complexity, space_complexity, url, rating,
      resource_type, notes, key_learnings, video_url, problem_description,
      test_cases, solved_at, operation_id
    } = body;
    
    // Check if new file was uploaded
    let solution_pic = req.body.solution_pic; // existing picture URL if passed back
    if (req.file) {
      solution_pic = `/uploads/${req.file.filename}`;
    }

    db.prepare(`
      UPDATE dsa_entries SET
        title = ?, type = ?, platform = ?, difficulty = ?, category = ?, status = ?,
        approach = ?, time_complexity = ?, space_complexity = ?, url = ?, rating = ?,
        resource_type = ?, notes = ?, key_learnings = ?, video_url = ?, problem_description = ?,
        test_cases = ?, solution_pic = ?, solved_at = ?, operation_id = ?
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
      video_url || null,
      problem_description || null,
      test_cases || null,
      solution_pic || null,
      solved_at || null,
      operation_id ? Number(operation_id) : null,
      id
    );

    if (Array.isArray(body.plan_ids)) {
      db.prepare('DELETE FROM study_plan_dsa WHERE dsa_id = ?').run(id);
      const insertLink = db.prepare('INSERT INTO study_plan_dsa (plan_id, dsa_id) VALUES (?, ?)');
      const insertLinks = db.transaction((planIds) => {
        for (const pid of planIds) {
          insertLink.run(pid, id);
        }
      });
      insertLinks(body.plan_ids);
    }

    const entry = parseEntry(db.prepare('SELECT * FROM dsa_entries WHERE id = ?').get(id));
    
    // Refetch plan_ids
    const links = db.prepare('SELECT plan_id FROM study_plan_dsa WHERE dsa_id = ?').all(id);
    entry.plan_ids = links.map(l => l.plan_id);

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
