const express = require('express');
const router = express.Router();
const connectDB = require('../db/connect');
const { requireAdmin } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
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

// Get all downloads
router.get('/', async (req, res) => {
  try {
    const db = await connectDB();
    const downloads = await db.collection('downloads').find({}).sort({ createdAt: -1 }).toArray();
    res.json(downloads);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload new document (admin only)
router.post('/', requireAdmin, upload.single('document'), async (req, res) => {
  try {
    const { title, description } = req.body;
    const document = req.file ? `/uploads/${req.file.filename}` : null;

    if (!document || !title) {
      return res.status(400).json({ error: 'Document and title are required' });
    }

    const db = await connectDB();
    const downloadItem = {
      title,
      description: description || '',
      document,
      filename: req.file.originalname,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('downloads').insertOne(downloadItem);
    res.json({ success: true, item: { ...downloadItem, _id: result.insertedId } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update download item (admin only)
router.put('/:id', requireAdmin, upload.single('document'), async (req, res) => {
  try {
    const { title, description } = req.body;
    const document = req.file ? `/uploads/${req.file.filename}` : undefined;
    const filename = req.file ? req.file.originalname : undefined;

    const updateData = {
      title,
      description,
      updatedAt: new Date()
    };

    if (document) {
      updateData.document = document;
      updateData.filename = filename;
    }

    const db = await connectDB();
    await db.collection('downloads').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updateData }
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete download item (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const db = await connectDB();
    const item = await db.collection('downloads').findOne({ _id: new ObjectId(req.params.id) });

    if (item && item.document) {
      // Delete the file from filesystem
      const filePath = path.join(__dirname, '..', item.document);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await db.collection('downloads').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search downloads
router.get('/search/:query', async (req, res) => {
  try {
    const query = req.params.query;
    const db = await connectDB();
    const downloads = await db.collection('downloads').find({
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ]
    }).sort({ createdAt: -1 }).toArray();
    res.json(downloads);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;