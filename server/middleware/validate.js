function validateEnquiry(req, res, next) {
  const { name, phone, city, product } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name is required and must be at least 2 characters.');
  }

  if (!phone || typeof phone !== 'string' || phone.trim().length < 7) {
    errors.push('A valid phone or mobile number is required.');
  }

  if (!city || typeof city !== 'string' || city.trim().length < 2) {
    errors.push('Delivery city and state are required.');
  }

  if (!product || typeof product !== 'string') {
    errors.push('Product selection is required.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  // Clean inputs
  req.body.name = name.trim().slice(0, 100);
  req.body.phone = phone.trim().slice(0, 30);
  req.body.city = city.trim().slice(0, 100);
  req.body.business = (req.body.business || '').trim().slice(0, 150);
  req.body.message = (req.body.message || '').trim().slice(0, 1000);

  next();
}

function validateProduct(req, res, next) {
  const { name, category } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Product name is required.');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  req.body.name = name.trim();
  if (category) req.body.category = category.trim();

  next();
}

module.exports = {
  validateEnquiry,
  validateProduct
};
