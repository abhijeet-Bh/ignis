const express = require('express');
const router = express.Router();
const db = require('../db/database');

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL_NAME = "llama-3.3-70b-versatile";

const systemPrompt = `You are an expert ATS (Applicant Tracking System) parser and technical recruiter. 
Analyze the provided Resume and Job Description (JD). 
Respond ONLY with a valid JSON object matching this exact structure:
{
  "overall_score": 0, // Integer 0-100 indicating overall match
  "section_scores": {
    "skills_match": 0,
    "experience_match": 0,
    "education_match": 0,
    "keyword_density": 0,
    "role_alignment": 0
  },
  "keywords_matched": ["keyword1", "keyword2"],
  "keywords_missing": ["keyword3", "keyword4"],
  "llm_summary": "A concise paragraph summarizing the fit and major gaps.",
  "llm_suggestions": ["Actionable tip 1", "Actionable tip 2"]
}

Important Rules:
1. Be critical and realistic. A 100% score should be extremely rare.
2. Focus on hard skills, technologies, and years of experience.
3. 'keywords_matched' and 'keywords_missing' should be specific technologies, methodologies, or certifications.
4. Output must be raw JSON with no markdown wrapping.`;

// POST /api/ats/scan - Scan resume against JD using Groq
router.post('/scan', async (req, res, next) => {
  try {
    const { resume_text, jd_text } = req.body;

    if (!resume_text || !jd_text) {
      return res.status(400).json({ error: 'resume_text and jd_text are required' });
    }

    // MOCK DATA FOR UI TESTING (Bypassing LLM)
    await new Promise(r => setTimeout(r, 1500)); // Simulate API delay
    
    const resultJson = {
      "overall_score": 75,
      "section_scores": {
        "skills_match": 80,
        "experience_match": 70,
        "education_match": 100,
        "keyword_density": 65,
        "role_alignment": 85
      },
      "keywords_matched": ["React", "JavaScript", "Node.js", "Express"],
      "keywords_missing": ["TypeScript", "AWS", "GraphQL", "Docker"],
      "llm_summary": "The candidate has a solid foundation in frontend technologies like React and JavaScript, which aligns well with the core requirements. However, there is a noticeable gap in backend and cloud infrastructure skills, specifically AWS and GraphQL, which are highly desired for this role.",
      "llm_suggestions": [
        "Highlight any exposure to TypeScript or strongly typed languages.",
        "Consider adding a personal project that utilizes AWS services to demonstrate cloud proficiency.",
        "Emphasize experience working with REST APIs as a bridge to GraphQL concepts."
      ]
    };

    return res.json(resultJson);

    const settings = db.prepare('SELECT groq_api_key FROM user_settings WHERE id = 1').get();
    if (!settings || !settings.groq_api_key) {
      return res.status(401).json({ error: 'Groq API key not configured in Settings.' });
    }

    const groqKey = settings.groq_api_key;

  } catch (error) {
    console.error("ATS Scan Error:", error);
    next(error);
  }
});

// POST /api/ats/scans - Save a scan
router.post('/scans', (req, res, next) => {
  try {
    const { 
      job_id, score, resume_text, jd_text, keywords_matched, keywords_missing, 
      section_scores, llm_summary, llm_suggestions 
    } = req.body;

    const stmt = db.prepare(`
      INSERT INTO ats_scans (job_id, score, resume_text, jd_text, keywords_matched, keywords_missing, section_scores, llm_summary, llm_suggestions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = stmt.run(
      job_id || null, 
      score, 
      resume_text, 
      jd_text, 
      JSON.stringify(keywords_matched || []), 
      JSON.stringify(keywords_missing || []),
      JSON.stringify(section_scores || {}),
      llm_summary || "",
      JSON.stringify(llm_suggestions || [])
    );

    const newScan = db.prepare('SELECT * FROM ats_scans WHERE id = ?').get(info.lastInsertRowid);
    
    newScan.keywords_matched = JSON.parse(newScan.keywords_matched || '[]');
    newScan.keywords_missing = JSON.parse(newScan.keywords_missing || '[]');
    newScan.section_scores = JSON.parse(newScan.section_scores || '{}');
    newScan.llm_suggestions = JSON.parse(newScan.llm_suggestions || '[]');

    res.status(201).json(newScan);
  } catch (error) {
    next(error);
  }
});

// GET /api/ats/scans - Get past scans
router.get('/scans', (req, res, next) => {
  try {
    const scans = db.prepare('SELECT id, job_id, score, substr(jd_text, 1, 100) as jd_snippet, keywords_matched, keywords_missing, created_at FROM ats_scans ORDER BY created_at DESC LIMIT 50').all();
    
    const parsedScans = scans.map(scan => ({
      ...scan,
      keywords_matched: JSON.parse(scan.keywords_matched || '[]'),
      keywords_missing: JSON.parse(scan.keywords_missing || '[]')
    }));

    res.json(parsedScans);
  } catch (error) {
    next(error);
  }
});

// GET /api/ats/scans/:id - Get specific scan
router.get('/scans/:id', (req, res, next) => {
  try {
    const scan = db.prepare('SELECT * FROM ats_scans WHERE id = ?').get(req.params.id);
    if (!scan) return res.status(404).json({ error: 'Scan not found' });

    scan.keywords_matched = JSON.parse(scan.keywords_matched || '[]');
    scan.keywords_missing = JSON.parse(scan.keywords_missing || '[]');
    scan.section_scores = JSON.parse(scan.section_scores || '{}');
    scan.llm_suggestions = JSON.parse(scan.llm_suggestions || '[]');

    res.json(scan);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/ats/scans/:id
router.delete('/scans/:id', (req, res, next) => {
  try {
    const info = db.prepare('DELETE FROM ats_scans WHERE id = ?').run(req.params.id);
    if (info.changes === 0) return res.status(404).json({ error: 'Scan not found' });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/ats/scans/:id/attach-job
router.patch('/scans/:id/attach-job', (req, res, next) => {
  try {
    const { job_id } = req.body;
    const scanId = req.params.id;

    if (!job_id) return res.status(400).json({ error: 'job_id is required' });

    const scan = db.prepare('SELECT * FROM ats_scans WHERE id = ?').get(scanId);
    if (!scan) return res.status(404).json({ error: 'Scan not found' });

    db.prepare('UPDATE ats_scans SET job_id = ? WHERE id = ?').run(job_id, scanId);

    db.prepare(`
      UPDATE jobs 
      SET ats_score = ?, ats_keywords_matched = ?, ats_keywords_missing = ?, ats_scanned_at = datetime('now')
      WHERE id = ?
    `).run(scan.score, scan.keywords_matched, scan.keywords_missing, job_id);

    res.json({ success: true, message: 'Attached successfully' });
  } catch (error) {
    next(error);
  }
});

// GET /api/ats/test-groq - Test the API key
router.get('/test-groq', async (req, res, next) => {
  try {
    const settings = db.prepare('SELECT groq_api_key FROM user_settings WHERE id = 1').get();
    if (!settings || !settings.groq_api_key) {
      return res.status(400).json({ success: false, error: 'No key provided' });
    }

    const response = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { "Authorization": `Bearer ${settings.groq_api_key}` }
    });

    if (response.ok) {
      res.json({ success: true });
    } else {
      res.status(400).json({ success: false, error: 'Invalid API Key' });
    }
  } catch (error) {
    console.error("Groq Test Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
