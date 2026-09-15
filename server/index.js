require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const jobsRouter = require('./routes/jobs');
const settingsRouter = require('./routes/settings');
const operationsRouter = require('./routes/operations');
const dsaRouter = require('./routes/dsa');
const studyPlanRouter = require('./routes/studyPlan');
const backupRouter = require('./routes/backup');
const atsRouter = require('./routes/ats');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/jobs', jobsRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/operations', operationsRouter);
app.use('/api/dsa', dsaRouter);
app.use('/api/study-plans', studyPlanRouter);
app.use('/api/backup', backupRouter);
app.use('/api/ats', atsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Ignis API is running' });
});

// Error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
});
