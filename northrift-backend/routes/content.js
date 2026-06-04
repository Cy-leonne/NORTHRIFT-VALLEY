const express = require('express');
const router = express.Router();
const connectDB = require('../db/connect');
const { requireAdmin } = require('../middleware/auth');

router.get('/:name', async (req, res) => {
  try {
    const db = await connectDB();
    const section = await db.collection('sections').findOne({ name: req.params.name });
    // Return empty content for missing sections so the frontend can keep its defaults.
    res.json(section ? { name: section.name, content: section.content } : { name: req.params.name, content: '' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin-only: update (or create) a content section
router.put('/update-section', requireAdmin, async (req, res) => {
  try {
    const { section, content } = req.body || {};
    if (!section || typeof section !== 'string') {
      return res.status(400).json({ error: 'Section is required' });
    }
    if (typeof content !== 'string') {
      return res.status(400).json({ error: 'Content must be a string' });
    }

    const db = await connectDB();
    await db.collection('sections').updateOne(
      { name: section },
      {
        $set: {
          name: section,
          content,
          updatedAt: new Date(),
        },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true }
    );

    return res.json({ success: true, message: 'Section updated successfully' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
