const express = require('express');
const storage = require('../db/storage');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateProduct } = require('../middleware/validate');

const router = express.Router();

router.use(requireAuth);

// GET /api/products
router.get('/', async (req, res, next) => {
  try {
    const { category, status, search, page, limit } = req.query;
    const products = await storage.getProducts({
      category,
      status,
      search,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined
    });
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res, next) => {
  try {
    const product = await storage.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// POST /api/products
router.post('/', requireRole(['admin', 'editor']), validateProduct, async (req, res, next) => {
  try {
    const created = await storage.createProduct(req.body);

    await storage.logAudit({
      action: 'CREATE_PRODUCT',
      module: 'Products',
      user: req.user.email,
      details: `Created product: ${created.name} (${created.id})`,
      ip: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      data: created
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id
router.put('/:id', requireRole(['admin', 'editor']), validateProduct, async (req, res, next) => {
  try {
    const updated = await storage.updateProduct(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await storage.logAudit({
      action: 'UPDATE_PRODUCT',
      module: 'Products',
      user: req.user.email,
      details: `Updated product: ${updated.name} (${updated.id})`,
      ip: req.ip
    });

    res.json({
      success: true,
      message: 'Product updated successfully.',
      data: updated
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id
router.delete('/:id', requireRole(['admin']), async (req, res, next) => {
  try {
    const product = await storage.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await storage.deleteProduct(req.params.id);

    await storage.logAudit({
      action: 'DELETE_PRODUCT',
      module: 'Products',
      user: req.user.email,
      details: `Deleted product: ${product.name} (${product.id})`,
      ip: req.ip
    });

    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/products/reorder
router.post('/reorder', requireRole(['admin', 'editor']), async (req, res, next) => {
  try {
    const { orderIds } = req.body;
    if (!Array.isArray(orderIds)) {
      return res.status(400).json({ success: false, message: 'orderIds must be an array of IDs.' });
    }

    const reordered = await storage.reorderProducts(orderIds);
    res.json({ success: true, message: 'Products reordered successfully.', data: reordered });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
