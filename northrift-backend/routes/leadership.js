const express = require('express');
const router = express.Router();
const connectDB = require('../db/connect');
const { requireAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const { ObjectId } = require('mongodb');

// Configure multer for this route
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Get all leaders
router.get('/', async (req, res) => {
  try {
    const db = await connectDB();
    const leaders = await db.collection('leaders').find({}).sort({ order: 1 }).toArray();
    res.json(leaders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add new leader (admin only)
router.post('/', requireAdmin, upload.single('profilePicture'), async (req, res) => {
  try {
    const { name, role, bio } = req.body;
    const profilePicture = req.file ? `/uploads/${req.file.filename}` : null;

    if (!name || !role) {
      return res.status(400).json({ error: 'Name and role are required' });
    }

    const db = await connectDB();
    const lastLeader = await db.collection('leaders').findOne({}, { sort: { order: -1 } });
    const order = lastLeader ? lastLeader.order + 1 : 1;

    const leader = {
      name,
      role,
      bio: bio || '',
      profilePicture,
      order,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('leaders').insertOne(leader);
    res.json({ success: true, leader: { ...leader, _id: result.insertedId } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update leader (admin only)
router.put('/:id', requireAdmin, upload.single('profilePicture'), async (req, res) => {
  try {
    const { name, role, bio } = req.body;
    const profilePicture = req.file ? `/uploads/${req.file.filename}` : undefined;

    const updateData = {
      name,
      role,
      bio,
      updatedAt: new Date()
    };

    if (profilePicture) {
      updateData.profilePicture = profilePicture;
    }

    const db = await connectDB();
    await db.collection('leaders').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updateData }
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete leader (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const db = await connectDB();
    await db.collection('leaders').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reorder leaders (admin only)
router.put('/reorder', requireAdmin, async (req, res) => {
  try {
    const { leaders } = req.body; // Array of {id, order}
    const db = await connectDB();

    for (const leader of leaders) {
      await db.collection('leaders').updateOne(
        { _id: new ObjectId(leader.id) },
        { $set: { order: leader.order, updatedAt: new Date() } }
      );
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;