const express = require('express');
const storage = require('../db/storage');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/settings
router.get('/', async (req, res, next) => {
  try {
    const settings = await storage.getSettings();
    const seo = await storage.getSEO();
    res.json({
      success: true,
      data: {
        settings,
        seo
      }
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/settings/general
router.put('/general', requireRole(['admin']), async (req, res, next) => {
  try {
    const updated = await storage.updateSettings(req.body);

    await storage.logAudit({
      action: 'UPDATE_SETTINGS',
      module: 'Website Settings',
      user: req.user.email,
      details: 'Updated general website configuration',
      ip: req.ip
    });

    res.json({ success: true, message: 'Settings saved successfully.', data: updated });
  } catch (err) {
    next(err);
  }
});

// PUT /api/settings/seo
router.put('/seo', requireRole(['admin', 'editor']), async (req, res, next) => {
  try {
    const updated = await storage.updateSEO(req.body);

    await storage.logAudit({
      action: 'UPDATE_SEO',
      module: 'SEO Management',
      user: req.user.email,
      details: 'Updated SEO meta tags and sitemap settings',
      ip: req.ip
    });

    res.json({ success: true, message: 'SEO configuration updated successfully.', data: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
