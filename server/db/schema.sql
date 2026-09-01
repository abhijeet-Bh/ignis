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
  applied_at  TEXT,
  deadline    TEXT,
  created_at  TEXT DEFAULT (datetime('now')),
  updated_at  TEXT DEFAULT (datetime('now'))
);
