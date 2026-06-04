const express = require('express');
const router = express.Router();
const connectDB = require('../db/connect');
const { requireAdmin } = require('../middleware/auth');

// Example protected route: admin stats
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const db = await connectDB();
    const totalMessages = await db.collection('messages').countDocuments();
    const totalSections = await db.collection('sections').countDocuments();
    const totalUsers = await db.collection('users').countDocuments();

    res.json({ totalMessages, totalSections, totalUsers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
