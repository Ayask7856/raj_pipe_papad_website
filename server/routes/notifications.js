const express = require('express');
const storage = require('../db/storage');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/notifications
router.get('/', async (req, res, next) => {
  try {
    const list = await storage.getNotifications();
    const unreadCount = await storage.getUnreadNotificationCount();
    res.json({ success: true, unreadCount, data: list });
  } catch (err) {
    next(err);
  }
});

// GET /api/notifications/unread-count
router.get('/unread-count', async (req, res, next) => {
  try {
    const count = await storage.getUnreadNotificationCount();
    res.json({ success: true, unreadCount: count });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', async (req, res, next) => {
  try {
    await storage.markNotificationRead(req.params.id);
    res.json({ success: true, message: 'Notification marked as read.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/notifications/mark-all-read
router.post('/mark-all-read', async (req, res, next) => {
  try {
    await storage.markAllNotificationsRead();
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/notifications/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await storage.deleteNotification(req.params.id);
    res.json({ success: true, message: 'Notification removed.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
