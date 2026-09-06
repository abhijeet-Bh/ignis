const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Connect to the SQLite DB
const dbPath = path.resolve(__dirname, 'database.db');
const isDev = process.env.NODE_ENV === 'development';
const db = new Database(dbPath, isDev ? { verbose: console.log } : {});

// Enable foreign keys
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
const schemaPath = path.resolve(__dirname, 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf-8');

try {
  db.exec(schema);
  console.log('✅ Database schema initialized successfully');

  // Run migrations for Study Plans (ignore errors if columns already exist)
  try {
    db.exec(`
      ALTER TABLE user_settings ADD COLUMN study_plan_durations TEXT DEFAULT '["1M","3M","6M","1Y"]';
      ALTER TABLE user_settings ADD COLUMN study_plan_default_duration TEXT DEFAULT '1M';
      ALTER TABLE user_settings ADD COLUMN study_plan_daily_goal_label TEXT DEFAULT 'problems / topics';
    `);
    console.log('✅ Study plan schema migrations applied successfully');
  } catch (e) {
    // Columns likely already exist, which is fine
  }

} catch (error) {
  console.error('❌ Error initializing database schema:', error);
}

module.exports = db;
