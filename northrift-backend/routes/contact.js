const express = require('express');
const router = express.Router();
const connectDB = require('../db/connect');
const { requireAdmin } = require('../middleware/auth');
const { ObjectId } = require('mongodb');

router.post('/', async (req, res) => {
  try {
    const db = await connectDB();
    const messages = db.collection('messages');
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    await messages.insertOne({ name, email, message, createdAt: new Date() });
    res.json({ success: true, message: 'Message submitted successfully' });
  } catch (err) {
    console.error('Error saving message:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin-only: list all contact messages
router.get('/', requireAdmin, async (req, res) => {
  try {
    const db = await connectDB();
    const messages = await db
      .collection('messages')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    // Serialize ObjectId for frontend use
    res.json(
      messages.map((m) => ({
        ...m,
        _id: m?._id ? String(m._id) : undefined,
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin-only: delete a message by id
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!id) return res.status(400).json({ error: 'Id is required' });

    const db = await connectDB();
    const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };
    const result = await db.collection('messages').deleteOne(filter);
    if (!result.deletedCount) return res.status(404).json({ error: 'Message not found' });

    return res.json({ success: true, message: 'Message deleted' });
  } catch (err) {
    return res.status(400).json({ error: 'Invalid message id' });
  }
});

module.exports = router;
