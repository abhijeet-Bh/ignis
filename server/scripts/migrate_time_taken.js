/**
 * Migration: Add time_taken column to dsa_entries
 * Run: node server/scripts/migrate_time_taken.js
 */

const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, '../db/database.db');
const db = new Database(dbPath);

try {
  const cols = db.prepare("PRAGMA table_info(dsa_entries)").all();
  const hasCol = cols.some(c => c.name === 'time_taken');

  if (hasCol) {
    console.log('✓ Column time_taken already exists — nothing to do.');
  } else {
    db.prepare('ALTER TABLE dsa_entries ADD COLUMN time_taken INTEGER').run();
    console.log('✓ Successfully added time_taken (INTEGER) column to dsa_entries.');
  }
} catch (err) {
  console.error('✗ Migration failed:', err.message);
  process.exit(1);
} finally {
  db.close();
}
