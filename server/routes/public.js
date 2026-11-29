const express = require('express');
const storage = require('../db/storage');
const { validateEnquiry } = require('../middleware/validate');

const router = express.Router();

// GET /api/public/content
router.get('/content', async (req, res, next) => {
  try {
    const content = await storage.getContent();
    const settings = await storage.getSettings();
    res.json({
      success: true,
      data: {
        content,
        settings: {
          siteName: settings.siteName,
          tagline: settings.tagline,
          phone: settings.phone,
          whatsapp: settings.whatsapp,
          email: settings.email,
          address: settings.address,
          socialLinks: settings.socialLinks,
          footerAbout: settings.footerAbout,
          copyrightText: settings.copyrightText,
          disclaimer: settings.disclaimer,
          maintenanceMode: settings.maintenanceMode
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/products
router.get('/products', async (req, res, next) => {
  try {
    const products = await storage.getProducts({ status: 'published' });
    res.json({ success: true, count: products.length, data: products });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/products/:idOrSlug
router.get('/products/:idOrSlug', async (req, res, next) => {
  try {
    const products = await storage.getProducts({ status: 'published' });
    const product = products.find(p => p.id === req.params.idOrSlug || p.slug === req.params.idOrSlug);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// POST /api/public/enquiry
router.post('/enquiry', validateEnquiry, async (req, res, next) => {
  try {
    const newEnquiry = await storage.createEnquiry(req.body);
    const settings = await storage.getSettings();

    const targetWhatsapp = settings.whatsapp || '917870982804';
    const messageLines = [
      'Namaste RAJ PIPE PAPAD, mujhe wholesale / bulk order quotation chahiye.',
      '',
      `Name: ${newEnquiry.name}`,
      `Mobile: ${newEnquiry.phone}`,
      `Business: ${newEnquiry.business || 'Not provided'}`,
      `Delivery location: ${newEnquiry.city}`,
      `Product: ${newEnquiry.product}`,
      `Quantity: ${newEnquiry.quantity}`,
      `Packaging: ${newEnquiry.packaging || 'Standard'}`,
      `Additional details: ${newEnquiry.message || 'None'}`,
      '',
      'Please share wholesale rate, MOQ, transport and payment terms.'
    ];

    const encodedMessage = encodeURIComponent(messageLines.join('\n'));
    const whatsappUrl = `https://wa.me/${targetWhatsapp}?text=${encodedMessage}`;

    res.status(201).json({
      success: true,
      message: 'Enquiry received successfully! Directing you to WhatsApp for instant confirmation.',
      enquiryId: newEnquiry.id,
      whatsappUrl
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/settings
router.get('/settings', async (req, res, next) => {
  try {
    const settings = await storage.getSettings();
    res.json({
      success: true,
      data: {
        siteName: settings.siteName,
        tagline: settings.tagline,
        phone: settings.phone,
        whatsapp: settings.whatsapp,
        email: settings.email,
        address: settings.address,
        businessHours: settings.businessHours,
        socialLinks: settings.socialLinks,
        maintenanceMode: settings.maintenanceMode
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/seo
router.get('/seo', async (req, res, next) => {
  try {
    const seo = await storage.getSEO();
    const settings = await storage.getSettings();

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: settings.siteName,
      description: seo.metaDescription,
      telephone: settings.phone,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Barbigha',
        addressRegion: 'Bihar',
        addressCountry: 'India'
      },
      url: seo.canonicalUrl || 'https://rajpipepapad.com',
      currenciesAccepted: 'INR',
      priceRange: '₹₹'
    };

    res.json({ success: true, data: { ...seo, jsonLd } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
