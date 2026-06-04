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

// Get all gallery images
router.get('/', async (req, res) => {
  try {
    const db = await connectDB();
    const images = await db.collection('gallery').find({}).sort({ createdAt: -1 }).toArray();
    res.json(images);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload new image (admin only)
router.post('/', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { caption } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    if (!image) {
      return res.status(400).json({ error: 'Image is required' });
    }

    const db = await connectDB();
    const galleryItem = {
      image,
      caption: caption || '',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('gallery').insertOne(galleryItem);
    res.json({ success: true, item: { ...galleryItem, _id: result.insertedId } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update gallery item (admin only)
router.put('/:id', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { caption } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : undefined;

    const updateData = {
      caption,
      updatedAt: new Date()
    };

    if (image) {
      updateData.image = image;
    }

    const db = await connectDB();
    await db.collection('gallery').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updateData }
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete gallery item (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const db = await connectDB();
    const item = await db.collection('gallery').findOne({ _id: new ObjectId(req.params.id) });

    if (item && item.image) {
      // Delete the file from filesystem
      const filePath = path.join(__dirname, '..', item.image);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await db.collection('gallery').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;