CREATE TABLE IF NOT EXISTS jobs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  company     TEXT NOT NULL,
  role        TEXT NOT NULL,
  status      TEXT DEFAULT 'Wishlist',   -- Wishlist | Applied | Screening | Interview | Offer | Rejected | Accepted
  location    TEXT,
  job_type    TEXT,                      -- Remote | Hybrid | On-site
  salary_min  INTEGER,
  salary_max  INTEGER,
  salary_type TEXT DEFAULT 'Range',      -- Range | Unknown | Negotiable | Undisclosed
  url         TEXT,
  notes       TEXT,
  priority    TEXT DEFAULT 'Medium',     -- Low | Medium | High
  currency    TEXT DEFAULT 'USD',
  company_logo TEXT,
  operation_id INTEGER DEFAULT 1,
  applied_at  TEXT,
  deadline    TEXT,
  application_type TEXT DEFAULT 'Normal', -- Normal | Referral
  referrer_name TEXT,
  platform    TEXT DEFAULT 'LinkedIn',
  job_id      TEXT,
  experience_min REAL,
  experience_max REAL,
  skills      TEXT,
  confidence  INTEGER,
  ats_score   INTEGER DEFAULT NULL,
  ats_keywords_matched TEXT DEFAULT NULL,
  ats_keywords_missing TEXT DEFAULT NULL,
  ats_scanned_at TEXT DEFAULT NULL,
  created_at  TEXT DEFAULT (datetime('now')),
  updated_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS operations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  target_date TEXT,
  target_date_changes INTEGER DEFAULT 0,
  created_at_changes INTEGER DEFAULT 0,
  status TEXT DEFAULT 'Active',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ats_scans (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id           INTEGER DEFAULT NULL REFERENCES jobs(id) ON DELETE SET NULL,
  score            INTEGER NOT NULL,
  resume_text      TEXT NOT NULL,
  jd_text          TEXT NOT NULL,
  keywords_matched TEXT DEFAULT '[]',
  keywords_missing TEXT DEFAULT '[]',
  section_scores   TEXT DEFAULT '{}',
  llm_summary      TEXT,
  llm_suggestions  TEXT DEFAULT '[]',
  created_at       TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS dsa_entries (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  title            TEXT NOT NULL,
  type             TEXT DEFAULT 'DSA',        -- DSA | SystemDesign | Learning
  platform         TEXT,                       -- LeetCode | HackerRank | etc.
  difficulty       TEXT,                       -- Easy | Medium | Hard (DSA only)
  category         TEXT,                       -- JSON array of tag strings
  status           TEXT DEFAULT 'Solved',      -- Solved | Attempted | Revisit | Studied | InProgress | ToReview | ToRead | Completed
  approach         TEXT,                       -- Notes / approach text
  time_complexity  TEXT,                       -- e.g. O(n log n)
  space_complexity TEXT,                       -- e.g. O(n)
  url              TEXT,
  rating           INTEGER DEFAULT 0,          -- 1-5 confidence / usefulness
  resource_type    TEXT,                       -- Article | Video | Course | Book | Podcast (Learning only)
  notes            TEXT,
  key_learnings    TEXT,                       -- markdown field for key takeaways
  video_url        TEXT,
  problem_description TEXT,
  test_cases       TEXT,
  solution_pic     TEXT,
  solved_at        TEXT,
  time_taken       INTEGER,                    -- time in seconds (e.g. 1530 = 00:25:30), DSA only
  operation_id     INTEGER,
  created_at       TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT DEFAULT 'Agent',
  title TEXT DEFAULT 'Software Engineer',
  profile_picture TEXT,
  base_currency TEXT DEFAULT 'USD',
  enable_company_logos BOOLEAN DEFAULT 0,
  onboarding_completed BOOLEAN DEFAULT 0,
  platforms_list TEXT DEFAULT '["LinkedIn", "GlassDoor", "CareerSite"]',
  enable_global_tracker BOOLEAN DEFAULT 0,
  streak_protection BOOLEAN DEFAULT 1,
  global_rating BOOLEAN DEFAULT 1,
  user_experience INTEGER,
  user_skills TEXT DEFAULT '[]',
  groq_api_key TEXT DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS study_plans (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  operation_id           INTEGER NOT NULL REFERENCES operations(id) ON DELETE CASCADE,
  title                  TEXT NOT NULL,
  duration_type          TEXT NOT NULL,          -- '1W'|'1M'|'3M'|'6M'|'1Y'
  start_date             TEXT NOT NULL,           -- ISO date string
  end_date               TEXT NOT NULL,           -- ISO date string (shifts on pause)
  original_end_date      TEXT NOT NULL,           -- Never changes, for reference
  status                 TEXT DEFAULT 'ACTIVE',   -- 'ACTIVE'|'PAUSED'|'COMPLETED'|'ABANDONED'
  daily_goal             TEXT,                    -- optional label e.g. "5 problems"
  
  -- Pause tracking
  pause_count            INTEGER DEFAULT 0,       -- increments each time paused (max 3)
  total_paused_days      REAL DEFAULT 0,          -- accumulated pause duration in days
  current_pause_start    TEXT,                    -- ISO datetime when last pause began (null if not paused)
  
  -- Date change tracking
  start_date_changes     INTEGER DEFAULT 0,       -- max 3
  end_date_changes       INTEGER DEFAULT 0,       -- max 3
  
  created_at             TEXT DEFAULT (datetime('now')),
  updated_at             TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS study_plan_pauses (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id        INTEGER NOT NULL REFERENCES study_plans(id) ON DELETE CASCADE,
  paused_at      TEXT NOT NULL,    -- ISO datetime
  resumed_at     TEXT,             -- ISO datetime (null if still paused)
  paused_days    REAL              -- calculated on resume
);

CREATE TABLE IF NOT EXISTS study_plan_dsa (
  plan_id        INTEGER NOT NULL REFERENCES study_plans(id) ON DELETE CASCADE,
  dsa_id         INTEGER NOT NULL REFERENCES dsa_entries(id) ON DELETE CASCADE,
  PRIMARY KEY (plan_id, dsa_id)
);
