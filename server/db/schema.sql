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
  user_skills TEXT DEFAULT '[]'
);
