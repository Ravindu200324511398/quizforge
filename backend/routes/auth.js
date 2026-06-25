const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const { auth, JWT_SECRET } = require('../middleware/auth');
const { upload, avatarsDir } = require('../middleware/upload');

const router = express.Router();

// Default avatar (emoji-style placeholder rendered client-side) — null
// means "use initials", which the frontend already handles.
const DEFAULT_AVATAR = null;

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar || DEFAULT_AVATAR,
  };
}

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });

    const existing = await db.users.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await db.users.insert({
      name, email,
      password: hashed,
      role: role === 'admin' ? 'admin' : 'student',
      avatar: DEFAULT_AVATAR,
      createdAt: new Date().toISOString()
    });

    const token = jwt.sign({ id: user._id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: publicUser(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await db.users.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: publicUser(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Current user (used to refresh profile data, e.g. after edits elsewhere)
router.get('/me', auth, async (req, res) => {
  try {
    const user = await db.users.findOne({ _id: req.user.id });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user: publicUser(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Update profile (name)
router.put('/profile', auth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Name cannot be empty' });

    await db.users.update({ _id: req.user.id }, { $set: { name: name.trim() } });
    const user = await db.users.findOne({ _id: req.user.id });
    res.json({ user: publicUser(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Upload / replace avatar photo
router.post('/avatar', auth, (req, res) => {
  upload.single('avatar')(req, res, async (err) => {
    if (err) {
      if (err.message === 'INVALID_FILE_TYPE') return res.status(400).json({ error: 'Please choose a JPG, PNG, or WEBP image' });
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'Image must be under 5MB' });
      return res.status(400).json({ error: 'Upload failed' });
    }
    try {
      if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

      const user = await db.users.findOne({ _id: req.user.id });

      // Remove the previous avatar file if it exists, to avoid orphaned files.
      if (user?.avatar) {
        const oldPath = path.join(avatarsDir, path.basename(user.avatar));
        fs.unlink(oldPath, () => {});
      }

      const avatarUrl = `/api/auth/avatars/${req.file.filename}`;
      await db.users.update({ _id: req.user.id }, { $set: { avatar: avatarUrl } });
      const updated = await db.users.findOne({ _id: req.user.id });
      res.json({ user: publicUser(updated) });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });
});

// Serve avatar files
router.get('/avatars/:filename', (req, res) => {
  const filePath = path.join(avatarsDir, req.params.filename);
  if (!filePath.startsWith(avatarsDir)) return res.status(400).end();
  res.sendFile(filePath, (err) => { if (err) res.status(404).end(); });
});

// Change password
router.put('/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Both passwords are required' });
    if (newPassword.length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters' });

    const user = await db.users.findOne({ _id: req.user.id });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return res.status(401).json({ error: 'Current password is incorrect' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await db.users.update({ _id: req.user.id }, { $set: { password: hashed } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Delete account (and associated attempts)
router.delete('/account', auth, async (req, res) => {
  try {
    const user = await db.users.findOne({ _id: req.user.id });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.avatar) {
      const oldPath = path.join(avatarsDir, path.basename(user.avatar));
      fs.unlink(oldPath, () => {});
    }

    await db.attempts.remove({ userId: req.user.id }, { multi: true });
    await db.users.remove({ _id: req.user.id }, {});
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
