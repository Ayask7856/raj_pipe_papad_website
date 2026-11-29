const express = require('express');
const storage = require('../db/storage');
const { requireAuth, requireRole } = require('../middleware/auth');
const { getSeedData } = require('../db/seedData');

const router = express.Router();

// All CMS routes require at least 'editor' role
router.use(requireAuth);
router.use(requireRole(['admin', 'editor']));

// GET /api/cms/content
router.get('/content', async (req, res, next) => {
  try {
    const content = await storage.getContent();
    res.json({ success: true, data: content });
  } catch (err) {
    next(err);
  }
});

// PUT /api/cms/content/:section
router.put('/content/:section', async (req, res, next) => {
  try {
    const { section } = req.params;
    const updated = await storage.updateContentSection(section, req.body);

    await storage.logAudit({
      action: 'UPDATE_CONTENT_SECTION',
      module: 'CMS Content',
      user: req.user.email,
      details: `Updated section: ${section}`,
      ip: req.ip
    });

    res.json({
      success: true,
      message: `Section '${section}' updated and published successfully.`,
      data: updated
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/cms/content (full update)
router.put('/content', async (req, res, next) => {
  try {
    const updated = await storage.updateFullContent(req.body);

    await storage.logAudit({
      action: 'UPDATE_ALL_CONTENT',
      module: 'CMS Content',
      user: req.user.email,
      details: 'Full content tree updated and published',
      ip: req.ip
    });

    res.json({
      success: true,
      message: 'All website content synchronized and published successfully.',
      data: updated
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/cms/reset/:section
router.post('/reset/:section', requireRole('admin'), async (req, res, next) => {
  try {
    const { section } = req.params;
    const seed = getSeedData();

    if (!seed.content[section]) {
      return res.status(400).json({ success: false, message: `Unknown section: ${section}` });
    }

    const restored = await storage.updateContentSection(section, seed.content[section]);

    await storage.logAudit({
      action: 'RESET_CONTENT_SECTION',
      module: 'CMS Content',
      user: req.user.email,
      details: `Reset section '${section}' to default seed data`,
      ip: req.ip
    });

    res.json({
      success: true,
      message: `Section '${section}' reset to default successfully.`,
      data: restored
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/cms/stats
router.get('/stats', async (req, res, next) => {
  try {
    const stats = await storage.getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
