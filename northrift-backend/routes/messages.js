const express = require('express');
const router = express.Router();
const connectDB = require('../db/connect');
const { requireAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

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

// Default empty message object
const defaultMessage = {
  name: '',
  message: '',
  profilePicture: null
};

// Get all official messages
router.get('/', async (req, res) => {
  try {
    const db = await connectDB();
    const messages = await db.collection('official_messages').find({}).toArray();
    
    // Return all three officials with their data or defaults
    const result = {
      chairman: messages.find(m => m.official === 'chairman') || { official: 'chairman', ...defaultMessage },
      'executive-secretary': messages.find(m => m.official === 'executive-secretary') || { official: 'executive-secretary', ...defaultMessage },
      treasurer: messages.find(m => m.official === 'treasurer') || { official: 'treasurer', ...defaultMessage }
    };
    
    res.json(result);
  } catch (err) {
    console.error('Error fetching all messages:', err);
    res.status(500).json({ 
      error: 'Failed to fetch messages',
      message: err.message 
    });
  }
});

// Get message for a specific official
router.get('/:official', async (req, res) => {
  try {
    const official = req.params.official;
    
    // Validate official name
    const validOfficials = ['chairman', 'executive-secretary', 'treasurer'];
    if (!validOfficials.includes(official)) {
      return res.status(400).json({ 
        error: 'Invalid official name',
        valid: validOfficials 
      });
    }

    const db = await connectDB();
    const messageData = await db.collection('official_messages').findOne({ official });
    
    // Always return consistent structure with all fields
    const response = {
      official,
      name: messageData?.name || '',
      message: messageData?.message || '',
      profilePicture: messageData?.profilePicture || null,
      createdAt: messageData?.createdAt || null,
      updatedAt: messageData?.updatedAt || null
    };
    
    res.json(response);
  } catch (err) {
    console.error(`Error fetching message for ${req.params.official}:`, err);
    res.status(500).json({ 
      error: 'Failed to fetch message',
      message: err.message 
    });
  }
});

// Update message for official (admin only)
router.put('/:official', requireAdmin, upload.single('profilePicture'), async (req, res) => {
  try {
    const official = req.params.official;
    const { message, name } = req.body;
    
    // Validate official name
    const validOfficials = ['chairman', 'executive-secretary', 'treasurer'];
    if (!validOfficials.includes(official)) {
      return res.status(400).json({ 
        error: 'Invalid official name',
        valid: validOfficials 
      });
    }

    const profilePicture = req.file ? `/uploads/${req.file.filename}` : undefined;

    const updateData = {
      name: (name || '').trim(),
      message: (message || '').trim(),
      updatedAt: new Date()
    };

    // Only update profilePicture if a new one was provided
    if (profilePicture) {
      updateData.profilePicture = profilePicture;
    }

    const db = await connectDB();
    const existing = await db.collection('official_messages').findOne({ official });
    if (existing) {
      await db.collection('official_messages').updateOne(
        { official },
        { $set: updateData }
      );
    } else {
      await db.collection('official_messages').insertOne({
        official,
        ...updateData,
        createdAt: new Date()
      });
    }

    // Fetch and return the updated message
    const updatedMessage = await db.collection('official_messages').findOne({ official });
    
    res.json({ 
      success: true,
      message: 'Message updated successfully',
      data: {
        official,
        name: updatedMessage?.name || '',
        message: updatedMessage?.message || '',
        profilePicture: updatedMessage?.profilePicture || null,
        updatedAt: updatedMessage?.updatedAt
      }
    });
  } catch (err) {
    console.error(`Error updating message for ${req.params.official}:`, err);
    res.status(500).json({ 
      error: 'Failed to update message',
      message: err.message 
    });
  }
});

module.exports = router;