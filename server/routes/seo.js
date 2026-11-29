const express = require('express');
const storage = require('../db/storage');

const router = express.Router();

// GET /sitemap.xml
router.get('/sitemap.xml', async (req, res, next) => {
  try {
    const seo = await storage.getSEO();
    const products = await storage.getProducts({ status: 'published' });
    const baseUrl = seo.canonicalUrl || `${req.protocol}://${req.get('host')}`;
    const today = new Date().toISOString().slice(0, 10);

    const staticUrls = [
      { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'daily' },
      { loc: `${baseUrl}/#products`, priority: '0.9', changefreq: 'weekly' },
      { loc: `${baseUrl}/#bulk`, priority: '0.9', changefreq: 'weekly' },
      { loc: `${baseUrl}/#distributors`, priority: '0.8', changefreq: 'monthly' },
      { loc: `${baseUrl}/#about`, priority: '0.7', changefreq: 'monthly' }
    ];

    const productUrls = products.map(p => ({
      loc: `${baseUrl}/#products`,
      priority: '0.8',
      changefreq: 'weekly'
    }));

    const allUrls = [...staticUrls];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

// GET /robots.txt
router.get('/robots.txt', async (req, res, next) => {
  try {
    const seo = await storage.getSEO();
    const baseUrl = seo.canonicalUrl || `${req.protocol}://${req.get('host')}`;
    const content = seo.robotsTxt || `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml`;

    res.header('Content-Type', 'text/plain');
    res.send(content);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
