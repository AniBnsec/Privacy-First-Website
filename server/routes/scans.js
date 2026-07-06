const express = require('express');
const router = express.Router();

// Save a scan
router.post('/', async (req, res) => {
  try {
    const { userId, scanId, matches } = req.body;
    const newScan = { userId, scanId, matches, timestamp: new Date() };
    req.db.scans.push(newScan);
    res.status(201).json(newScan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user scans
router.get('/:userId', async (req, res) => {
  try {
    const scans = req.db.scans.filter(s => s.userId === req.params.userId).sort((a,b) => b.timestamp - a.timestamp);
    res.json(scans);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
