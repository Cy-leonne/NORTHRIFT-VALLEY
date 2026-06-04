const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const connectDB = require('../db/connect');

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Register new user (bootstrap: superadmin -> admin -> user)
router.post('/register', async (req, res) => {
  try {
    const db = await connectDB();
    const users = db.collection('users');

    const { name, email, password } = req.body;
    const emailNorm = normalizeEmail(email);
    const nameNorm = String(name || '').trim();
    if (!nameNorm) return res.status(400).json({ error: 'Name is required' });
    if (!emailNorm) return res.status(400).json({ error: 'Email is required' });
    if (!password) return res.status(400).json({ error: 'Password is required' });

    // Check if user already exists
    const existingUser =
      (await users.findOne({ email: emailNorm })) ||
      (await users.findOne({ emailLower: emailNorm })) ||
      (await users.findOne({ email: { $regex: `^${escapeRegex(emailNorm)}$`, $options: 'i' } }));
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Bootstrap roles:
    // - first ever privileged account becomes superadmin
    // - second privileged account becomes admin
    // - everyone else becomes user
    const existingSuperAdmin = await users.findOne({ role: 'superadmin' });
    const existingAdmin = await users.findOne({ role: 'admin' });
    const role = !existingSuperAdmin ? 'superadmin' : (!existingAdmin ? 'admin' : 'user');

    await users.insertOne({
      name: nameNorm,
      email: emailNorm,
      emailLower: emailNorm,
      password: hashedPassword,
      role,
      createdAt: new Date()
    });

    res.json({ success: true, message: 'User registered successfully', role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const db = await connectDB();
    const users = db.collection('users');

    const { email, password } = req.body;
    const emailNorm = normalizeEmail(email);
    if (!emailNorm) return res.status(400).json({ error: 'Email is required' });
    if (!password) return res.status(400).json({ error: 'Password is required' });

    // Backwards-compatible lookup (older users may not have emailLower)
    const user =
      (await users.findOne({ email: emailNorm })) ||
      (await users.findOne({ emailLower: emailNorm })) ||
      (await users.findOne({ email: { $regex: `^${escapeRegex(emailNorm)}$`, $options: 'i' } }));

    if (!user) return res.status(400).json({ error: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    // Issue JWT
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ success: true, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
