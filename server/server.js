const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

const authRoutes = require('./routes/auth');
const scanRoutes = require('./routes/scans');
const aiRoutes = require('./routes/ai');

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// In-Memory Database for Demo Purposes (No MongoDB needed)
const db = {
  users: [],
  scans: []
};

// Make db available to routes
app.use((req, res, next) => {
  req.db = db;
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/ai', aiRoutes);

app.get('/', (req, res) => {
  res.send('Privacy Monitor API is running (Vercel Serverless)');
});

// Only listen if not running on Vercel
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
