const express = require('express');
const storage = require('../db/storage');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// GET /api/enquiries
router.get('/', async (req, res, next) => {
  try {
    const { status, search, page, limit } = req.query;
    const result = await storage.getEnquiries({
      status,
      search,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// GET /api/enquiries/export
router.get('/export', requireRole(['admin', 'editor']), async (req, res, next) => {
  try {
    const format = req.query.format === 'json' ? 'json' : 'csv';
    const result = await storage.getEnquiries({ limit: 10000 });

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="raj_pipe_papad_enquiries.json"');
      return res.send(JSON.stringify(result.items, null, 2));
    }

    // CSV format
    const headers = ['ID', 'Date', 'Name', 'Phone', 'Business', 'City', 'Product', 'Quantity', 'Packaging', 'Status', 'Message', 'Notes'];
    const rows = result.items.map(e => [
      `"${e.id}"`,
      `"${e.createdAt}"`,
      `"${(e.name || '').replace(/"/g, '""')}"`,
      `"${(e.phone || '').replace(/"/g, '""')}"`,
      `"${(e.business || '').replace(/"/g, '""')}"`,
      `"${(e.city || '').replace(/"/g, '""')}"`,
      `"${(e.product || '').replace(/"/g, '""')}"`,
      `"${(e.quantity || '').replace(/"/g, '""')}"`,
      `"${(e.packaging || '').replace(/"/g, '""')}"`,
      `"${(e.status || '').replace(/"/g, '""')}"`,
      `"${(e.message || '').replace(/"/g, '""')}"`,
      `"${(e.adminNotes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="raj_pipe_papad_enquiries.csv"');
    res.send(csvContent);
  } catch (err) {
    next(err);
  }
});

// GET /api/enquiries/:id
router.get('/:id', async (req, res, next) => {
  try {
    const enquiry = await storage.getEnquiryById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }
    res.json({ success: true, data: enquiry });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/enquiries/:id
router.patch('/:id', requireRole(['admin', 'editor']), async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const updated = await storage.updateEnquiryStatus(req.params.id, status, adminNotes);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    await storage.logAudit({
      action: 'UPDATE_ENQUIRY',
      module: 'Enquiries',
      user: req.user.email,
      details: `Updated enquiry ${req.params.id} (Status: ${status})`,
      ip: req.ip
    });

    res.json({ success: true, message: 'Enquiry updated successfully.', data: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/enquiries/:id
router.delete('/:id', requireRole(['admin']), async (req, res, next) => {
  try {
    const deleted = await storage.deleteEnquiry(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    await storage.logAudit({
      action: 'DELETE_ENQUIRY',
      module: 'Enquiries',
      user: req.user.email,
      details: `Deleted enquiry ${req.params.id}`,
      ip: req.ip
    });

    res.json({ success: true, message: 'Enquiry deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
