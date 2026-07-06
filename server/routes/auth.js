const express = require('express');
const router = express.Router();

// Simple registration / login for demo using in-memory array
router.post('/login', async (req, res) => {
  try {
    const { email } = req.body;
    let user = req.db.users.find(u => u.email === email);
    
    if (!user) {
      user = { id: 'u_' + Date.now(), email, createdAt: new Date() };
      req.db.users.push(user);
    }
    
    res.json({ message: 'Success', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
