const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const storage = require('../db/storage');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

const uploadsDir = path.join(__dirname, '..', '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, safeName);
  }
});

const upload = multer({
  storage: diskStorage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif|svg|mp4|webm/;
    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    const mime = file.mimetype.toLowerCase();

    if (allowed.test(ext) || allowed.test(mime)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images and web videos are permitted.'));
    }
  }
});

// GET /api/media
router.get('/', async (req, res, next) => {
  try {
    const media = await storage.getMedia();
    res.json({ success: true, count: media.length, data: media });
  } catch (err) {
    next(err);
  }
});

// POST /api/media/upload
router.post('/upload', requireRole(['admin', 'editor']), upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const publicUrl = '/uploads/' + req.file.filename;
    const mediaItem = await storage.addMedia({
      fileName: req.file.filename,
      originalName: req.file.originalname,
      url: publicUrl,
      mimeType: req.file.mimetype,
      size: req.file.size
    });

    await storage.logAudit({
      action: 'UPLOAD_MEDIA',
      module: 'Media',
      user: req.user.email,
      details: `Uploaded media: ${req.file.originalname} (${(req.file.size / 1024).toFixed(1)} KB)`,
      ip: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully.',
      data: mediaItem
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/media/:id
router.delete('/:id', requireRole(['admin']), async (req, res, next) => {
  try {
    const item = await storage.deleteMedia(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    // Attempt to delete physical file if inside /uploads
    if (item.fileName) {
      const filePath = path.join(uploadsDir, item.fileName);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (e) {
          console.warn('Could not remove file from disk:', e.message);
        }
      }
    }

    await storage.logAudit({
      action: 'DELETE_MEDIA',
      module: 'Media',
      user: req.user.email,
      details: `Deleted media ${item.fileName || item.id}`,
      ip: req.ip
    });

    res.json({ success: true, message: 'Media deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
