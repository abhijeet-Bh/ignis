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
  created_at  TEXT DEFAULT (datetime('now')),
  updated_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS operations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  target_date TEXT,
  status TEXT DEFAULT 'Active',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT DEFAULT 'Agent',
  title TEXT DEFAULT 'Software Engineer',
  profile_picture TEXT,
  base_currency TEXT DEFAULT 'USD',
  enable_company_logos BOOLEAN DEFAULT 0,
  onboarding_completed BOOLEAN DEFAULT 0,
  platforms_list TEXT DEFAULT '["LinkedIn", "GlassDoor", "CareerSite"]'
);
