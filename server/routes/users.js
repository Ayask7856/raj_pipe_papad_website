const express = require('express');
const bcrypt = require('bcryptjs');
const storage = require('../db/storage');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/users
router.get('/', requireRole(['admin']), async (req, res, next) => {
  try {
    const users = await storage.getUsers();
    res.json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
});

// POST /api/users
router.post('/', requireRole(['admin']), async (req, res, next) => {
  try {
    const { fullName, email, password, role } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Full name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existing = await storage.getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'User with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await storage.createUser({
      fullName,
      email,
      role: role || 'editor',
      passwordHash
    });

    await storage.logAudit({
      action: 'CREATE_USER',
      module: 'User Management',
      user: req.user.email,
      details: `Created team member: ${created.email} (${created.role})`,
      ip: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully.',
      data: created
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/:id
router.put('/:id', requireRole(['admin']), async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.password) {
      if (updates.password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
      }
      updates.passwordHash = await bcrypt.hash(updates.password, 10);
      delete updates.password;
    }

    const updated = await storage.updateUser(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await storage.logAudit({
      action: 'UPDATE_USER',
      module: 'User Management',
      user: req.user.email,
      details: `Updated user ${updated.email} (${updated.role}, status: ${updated.status})`,
      ip: req.ip
    });

    res.json({ success: true, message: 'User updated successfully.', data: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/:id
router.delete('/:id', requireRole(['admin']), async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
    }

    const targetUser = await storage.getUserById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await storage.deleteUser(req.params.id);

    await storage.logAudit({
      action: 'DELETE_USER',
      module: 'User Management',
      user: req.user.email,
      details: `Deleted user ${targetUser.email}`,
      ip: req.ip
    });

    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
