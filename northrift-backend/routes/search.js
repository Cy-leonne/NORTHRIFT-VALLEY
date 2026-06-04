const express = require('express');
const router = express.Router();
const connectDB = require('../db/connect');

// Search across all content
router.get('/:query', async (req, res) => {
  try {
    const query = req.params.query;
    const db = await connectDB();

    const results = {
      sections: [],
      leaders: [],
      messages: [],
      downloads: []
    };

    // Search sections
    const sections = await db.collection('sections').find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { content: { $regex: query, $options: 'i' } }
      ]
    }).toArray();
    results.sections = sections;

    // Search leaders
    const leaders = await db.collection('leaders').find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { role: { $regex: query, $options: 'i' } },
        { bio: { $regex: query, $options: 'i' } }
      ]
    }).toArray();
    results.leaders = leaders;

    // Search official messages
    const messages = await db.collection('official_messages').find({
      message: { $regex: query, $options: 'i' }
    }).toArray();
    results.messages = messages;

    // Search downloads
    const downloads = await db.collection('downloads').find({
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ]
    }).toArray();
    results.downloads = downloads;

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;