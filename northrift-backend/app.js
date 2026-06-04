const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

// Routes
const contentRoutes = require('./routes/content');
const contactRoutes = require('./routes/contact');
const adminRoutes = require('./routes/admin');
const authRoutes = require('./routes/auth');
const leadershipRoutes = require('./routes/leadership');
const messagesRoutes = require('./routes/messages');
const galleryRoutes = require('./routes/gallery');
const downloadsRoutes = require('./routes/downloads');
const searchRoutes = require('./routes/search');

function createApp() {
  const app = express();
  app.use(express.json());
  app.use(cors());

  // API routes
  app.use('/content', contentRoutes);
  app.use('/contact', contactRoutes);
  app.get(['/admin', '/admin/'], (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });
  app.use('/admin', adminRoutes);
  app.use('/auth', authRoutes);
  app.use('/leadership', leadershipRoutes);
  app.use('/messages', messagesRoutes);
  app.use('/gallery', galleryRoutes);
  app.use('/downloads', downloadsRoutes);
  app.use('/search', searchRoutes);

  // Static files
  const publicDir = path.join(__dirname, 'public');
  const uploadsDir = path.join(__dirname, 'uploads');
  app.use(express.static(publicDir));
  app.use('/uploads', express.static(uploadsDir));

  app.get('/', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  return app;
}

module.exports = { createApp };

