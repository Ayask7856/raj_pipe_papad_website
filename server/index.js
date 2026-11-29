require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const cmsRoutes = require('./routes/cms');
const productRoutes = require('./routes/products');
const enquiryRoutes = require('./routes/enquiries');
const mediaRoutes = require('./routes/media');
const userRoutes = require('./routes/users');
const settingsRoutes = require('./routes/settings');
const notificationRoutes = require('./routes/notifications');
const auditRoutes = require('./routes/audit');
const seoRoutes = require('./routes/seo');

const app = express();
const PORT = process.env.PORT || 5000;

// Security & performance middlewares
app.use(helmet({
  contentSecurityPolicy: false, // Allows inline styles, scripts and preview frames in CMS
  crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(compression());

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Rate limiting for API
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' }
});
app.use('/api/', apiLimiter);

// Specific rate limit for auth login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { success: false, message: 'Too many login attempts. Please try again after 15 minutes.' }
});
app.use('/api/auth/login', loginLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

// Also preserve legacy folder access
const legacyDir = path.join(__dirname, '..', 'raj_pipe_papad_website');
app.use('/raj_pipe_papad_website', express.static(legacyDir));

// System Health Endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    service: 'RAJ PIPE PAPAD Full-Stack CMS',
    version: '1.0.0'
  });
});

// SEO & crawler endpoints
app.use('/', seoRoutes);

// API route mounts
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/cms', cmsRoutes);
app.use('/api/products', productRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/users', userRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/audit', auditRoutes);

// Admin CMS SPA routing fallback
app.get('/admin*', (req, res) => {
  res.sendFile(path.join(publicDir, 'admin', 'index.html'));
});

// 404 & Centralized Error Handler
app.use(notFoundHandler);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 RAJ PIPE PAPAD Full-Stack Server Running`);
    console.log(`🌐 Public Website: http://localhost:${PORT}/`);
    console.log(`⚙️  Admin CMS:     http://localhost:${PORT}/admin`);
    console.log(`📦 Health Check:   http://localhost:${PORT}/health`);
    console.log(`=======================================================`);
  });
}

module.exports = app;
