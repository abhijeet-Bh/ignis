function errorHandler(err, req, res, next) {
  console.error('❌ Error:', err.message);
  
  // SQLite errors
  if (err.code && err.code.startsWith('SQLITE_')) {
    return res.status(400).json({ error: 'Database error', details: err.message });
  }

  res.status(500).json({ error: 'Internal server error', details: err.message });
}

module.exports = errorHandler;
