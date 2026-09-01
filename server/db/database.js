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
} catch (error) {
  console.error('❌ Error initializing database schema:', error);
}

module.exports = db;
