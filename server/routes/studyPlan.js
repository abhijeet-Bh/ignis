const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Helper to calculate days between two dates
function daysBetween(d1, d2) {
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  const diffTime = Math.abs(date2 - date1);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString().split('T')[0];
}

// GET /api/study-plans - Get all plans (optionally filtered by operation_id)
router.get('/', (req, res, next) => {
  try {
    const operationId = req.query.operation_id;
    let query = 'SELECT * FROM study_plans';
    const params = [];
    
    if (operationId) {
      query += ' WHERE operation_id = ?';
      params.push(operationId);
    }
    
    query += ' ORDER BY created_at DESC';
    const plans = db.prepare(query).all(...params);
    res.json(plans);
  } catch (error) {
    next(error);
  }
});

// GET /api/study-plans/:id - Get single plan with pause history
router.get('/:id', (req, res, next) => {
  try {
    const plan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    
    const pauses = db.prepare('SELECT * FROM study_plan_pauses WHERE plan_id = ? ORDER BY paused_at DESC').all(req.params.id);
    res.json({ ...plan, pauses });
  } catch (error) {
    next(error);
  }
});

// POST /api/study-plans - Create a new plan
router.post('/', (req, res, next) => {
  try {
    const { operation_id, title, duration_type, start_date, end_date, daily_goal } = req.body;

    const stmt = db.prepare(`
      INSERT INTO study_plans (operation_id, title, duration_type, start_date, end_date, original_end_date, daily_goal)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    const info = stmt.run(operation_id, title, duration_type, start_date, end_date, end_date, daily_goal);
    const newPlan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(newPlan);
  } catch (error) {
    next(error);
  }
});

// PUT /api/study-plans/:id - Update plan dates
router.put('/:id', (req, res, next) => {
  try {
    const { start_date, end_date } = req.body;
    const existing = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Plan not found' });

    let start_date_changes = existing.start_date_changes;
    let end_date_changes = existing.end_date_changes;

    const safeStartDate = start_date ? start_date.split('T')[0] : null;
    const safeEndDate = end_date ? end_date.split('T')[0] : null;
    const existingStart = existing.start_date ? existing.start_date.split('T')[0] : null;
    const existingEnd = existing.end_date ? existing.end_date.split('T')[0] : null;

    // Enforce start_date change limit
    if (safeStartDate && safeStartDate !== existingStart) {
      if (existing.start_date_changes >= 3)
        return res.status(400).json({ error: 'Start date change limit reached (max 3).' });
      start_date_changes += 1;
    }

    // Enforce end_date change limit
    if (safeEndDate && safeEndDate !== existingEnd) {
      if (existing.end_date_changes >= 3)
        return res.status(400).json({ error: 'End date change limit reached (max 3).' });
      end_date_changes += 1;
    }

    const stmt = db.prepare(`
      UPDATE study_plans 
      SET start_date = ?, end_date = ?, start_date_changes = ?, end_date_changes = ?, updated_at = datetime('now')
      WHERE id = ?
    `);
    stmt.run(safeStartDate || existingStart, safeEndDate || existingEnd, start_date_changes, end_date_changes, req.params.id);
    
    const updatedPlan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
    res.json(updatedPlan);
  } catch (error) {
    next(error);
  }
});

// PUT /api/study-plans/:id/status - Update plan status directly (complete/abandon)
router.put('/:id/status', (req, res, next) => {
    try {
        const { status } = req.body;
        const stmt = db.prepare('UPDATE study_plans SET status = ?, updated_at = datetime("now") WHERE id = ?');
        stmt.run(status, req.params.id);
        const updatedPlan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
        res.json(updatedPlan);
    } catch(error) {
        next(error);
    }
});


// POST /api/study-plans/:id/pause - Pause the plan
router.post('/:id/pause', (req, res, next) => {
  try {
    const plan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    if (plan.status !== 'ACTIVE') return res.status(400).json({ error: 'Only ACTIVE plans can be paused.' });

    // Enforce max 3 pauses
    if (plan.pause_count >= 3)
      return res.status(400).json({ error: 'Pause limit reached (max 3 pauses allowed).' });

    // Check 10% cap
    const totalDays = daysBetween(plan.start_date, plan.original_end_date) || 1; // avoid division by zero
    const maxPauseDays = totalDays * 0.10;
    if (plan.total_paused_days >= maxPauseDays)
      return res.status(400).json({ error: `Total pause time exceeds 10% of plan duration (${maxPauseDays.toFixed(1)} days).` });

    const now = new Date().toISOString();

    const stmt = db.prepare(`
      UPDATE study_plans 
      SET status = 'PAUSED', pause_count = pause_count + 1, current_pause_start = ?, updated_at = datetime('now')
      WHERE id = ?
    `);
    stmt.run(now, req.params.id);

    const updatedPlan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
    res.json(updatedPlan);
  } catch (error) {
    next(error);
  }
});

// POST /api/study-plans/:id/resume - Resume the plan
router.post('/:id/resume', (req, res, next) => {
  try {
    const plan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    if (plan.status !== 'PAUSED' || !plan.current_pause_start) 
      return res.status(400).json({ error: 'Plan is not currently paused.' });

    const now = new Date().toISOString();
    let pausedDays = daysBetween(plan.current_pause_start, now);
    
    // Check if accumulated pause would exceed 10% cap
    const totalDays = daysBetween(plan.start_date, plan.original_end_date) || 1;
    const maxPauseDays = totalDays * 0.10;
    
    // Clamp to max allowed if exceeded
    if (plan.total_paused_days + pausedDays > maxPauseDays) {
        pausedDays = Math.max(0, maxPauseDays - plan.total_paused_days);
    }
    
    const newTotalPaused = plan.total_paused_days + pausedDays;
    
    // Shift end_date forward by pausedDays
    const newEndDate = addDays(plan.end_date, Math.floor(pausedDays) || 1); // shift at least 1 day if paused 

    // Record in study_plan_pauses
    db.prepare(`
      INSERT INTO study_plan_pauses (plan_id, paused_at, resumed_at, paused_days)
      VALUES (?, ?, ?, ?)
    `).run(plan.id, plan.current_pause_start, now, pausedDays);

    // Update plan
    db.prepare(`
      UPDATE study_plans 
      SET status = 'ACTIVE', total_paused_days = ?, current_pause_start = NULL, end_date = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(newTotalPaused, newEndDate, req.params.id);

    const updatedPlan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
    res.json(updatedPlan);
  } catch (error) {
    next(error);
  }
});

// POST /api/study-plans/:id/complete - Mark plan as COMPLETED
router.post('/:id/complete', (req, res, next) => {
  try {
    const stmt = db.prepare(`UPDATE study_plans SET status = 'COMPLETED', updated_at = datetime('now') WHERE id = ?`);
    stmt.run(req.params.id);
    const updatedPlan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
    res.json(updatedPlan);
  } catch (error) {
    next(error);
  }
});

// GET /api/study-plans/:id/activity - Activity heatmap data
router.get('/:id/activity', (req, res, next) => {
  try {
    const plan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });

    // Get DSA entries explicitly linked to this plan
    const dsaEntries = db.prepare(`
        SELECT DATE(d.solved_at) as date, COUNT(*) as count 
        FROM dsa_entries d
        JOIN study_plan_dsa spd ON d.id = spd.dsa_id
        WHERE spd.plan_id = ? AND d.solved_at IS NOT NULL 
        GROUP BY DATE(d.solved_at)
    `).all(req.params.id);

    // Get job applications in date range
    const jobEntries = db.prepare(`
        SELECT DATE(applied_at) as date, COUNT(*) as count 
        FROM jobs 
        WHERE operation_id = ? AND applied_at IS NOT NULL
          AND DATE(applied_at) >= ? AND DATE(applied_at) <= ?
        GROUP BY DATE(applied_at)
    `).all(plan.operation_id, plan.start_date.split('T')[0], plan.end_date.split('T')[0]);

    // Merge by date
    const activityMap = {};
    
    dsaEntries.forEach(entry => {
        activityMap[entry.date] = { date: entry.date, dsa_count: entry.count, job_count: 0, total: entry.count };
    });
    
    jobEntries.forEach(entry => {
        if (!activityMap[entry.date]) {
            activityMap[entry.date] = { date: entry.date, dsa_count: 0, job_count: 0, total: 0 };
        }
        activityMap[entry.date].job_count += entry.count;
        activityMap[entry.date].total += entry.count;
    });

    res.json(Object.values(activityMap));
  } catch (error) {
    next(error);
  }
});

// GET /api/study-plans/:id/stats - Summary stats
router.get('/:id/stats', (req, res, next) => {
    try {
        const plan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
        if (!plan) return res.status(404).json({ error: 'Plan not found' });
        
        // Calculate total tasks
        const dsaTotal = db.prepare(`
            SELECT COUNT(*) as count 
            FROM dsa_entries d
            JOIN study_plan_dsa spd ON d.id = spd.dsa_id
            WHERE spd.plan_id = ? AND d.solved_at IS NOT NULL
        `).get(req.params.id).count;
        const jobsTotal = db.prepare('SELECT COUNT(*) as count FROM jobs WHERE operation_id = ? AND applied_at IS NOT NULL AND DATE(applied_at) >= ? AND DATE(applied_at) <= ?').get(plan.operation_id, plan.start_date.split('T')[0], plan.end_date.split('T')[0]).count;
        
        const totalTasks = dsaTotal + jobsTotal;

        // Calculate Streak Data
        const dsaDates = db.prepare(`
            SELECT DISTINCT DATE(d.solved_at) as date
            FROM dsa_entries d
            JOIN study_plan_dsa spd ON d.id = spd.dsa_id
            WHERE spd.plan_id = ? AND d.solved_at IS NOT NULL 
        `).all(req.params.id);

        const jobDates = db.prepare(`
            SELECT DISTINCT DATE(applied_at) as date
            FROM jobs 
            WHERE operation_id = ? AND applied_at IS NOT NULL
              AND DATE(applied_at) >= ? AND DATE(applied_at) <= ?
        `).all(plan.operation_id, plan.start_date.split('T')[0], plan.end_date.split('T')[0]);

        const activeDatesSet = new Set();
        dsaDates.forEach(r => activeDatesSet.add(r.date));
        jobDates.forEach(r => activeDatesSet.add(r.date));
        const activeDates = Array.from(activeDatesSet).sort();

        let longestStreak = 0;
        let tempStreak = 0;
        let lastDate = null;
        
        for (let i = 0; i < activeDates.length; i++) {
            const dateStr = activeDates[i];
            if (!lastDate) {
                tempStreak = 1;
            } else {
                const diff = daysBetween(lastDate, dateStr);
                if (diff === 1) {
                    tempStreak++;
                } else if (diff > 1) {
                    tempStreak = 1;
                }
            }
            if (tempStreak > longestStreak) {
                longestStreak = tempStreak;
            }
            lastDate = dateStr;
        }

        let currentStreak = 0;
        const todayStr = new Date().toISOString().split('T')[0];
        const yesterdayDate = new Date();
        yesterdayDate.setDate(yesterdayDate.getDate() - 1);
        const yesterdayStr = yesterdayDate.toISOString().split('T')[0];

        if (activeDatesSet.has(todayStr)) {
            currentStreak = 1;
            let d = new Date(todayStr);
            d.setDate(d.getDate() - 1);
            while (activeDatesSet.has(d.toISOString().split('T')[0])) {
                currentStreak++;
                d.setDate(d.getDate() - 1);
            }
        } else if (activeDatesSet.has(yesterdayStr)) {
            currentStreak = 1;
            let d = new Date(yesterdayStr);
            d.setDate(d.getDate() - 1);
            while (activeDatesSet.has(d.toISOString().split('T')[0])) {
                currentStreak++;
                d.setDate(d.getDate() - 1);
            }
        }

        // On Track Pct (days with activity / days passed in plan)
        let planStartStr = plan.start_date.split('T')[0];
        // Don't count days passed if plan hasn't started yet
        let daysPassed = 1;
        if (new Date(todayStr) >= new Date(planStartStr)) {
            daysPassed = Math.max(1, daysBetween(planStartStr, todayStr) + 1);
        }
        // If plan is completed/abandoned, we bound the days passed by the end date
        if (plan.status !== 'ACTIVE' && plan.status !== 'PAUSED') {
            const endStr = plan.end_date.split('T')[0];
            if (new Date(endStr) < new Date(todayStr)) {
               daysPassed = Math.max(1, daysBetween(planStartStr, endStr) + 1);
            }
        }

        const onTrackPct = Math.min(100, Math.round((activeDates.length / daysPassed) * 100));

        res.json({
            totalTasks,
            dsaTotal,
            jobsTotal,
            currentStreak,
            longestStreak,
            onTrackPct
        });

    } catch (error) {
        next(error);
    }
});

// DELETE /api/study-plans/:id - Delete a plan completely
router.delete('/:id', (req, res, next) => {
    try {
        const plan = db.prepare('SELECT * FROM study_plans WHERE id = ?').get(req.params.id);
        if (!plan) return res.status(404).json({ error: 'Plan not found' });

        db.prepare('DELETE FROM study_plans WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
});


module.exports = router;
