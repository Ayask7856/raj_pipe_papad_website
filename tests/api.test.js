const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

// Set test environment
process.env.NODE_ENV = 'test';
process.env.PORT = 5001;

const app = require('../server/index');

let server;
let baseUrl;
let authToken = null;
let createdProductId = null;
let createdEnquiryId = null;

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const reqOptions = {
      method: options.method || 'GET',
      headers: options.headers || {}
    };

    if (options.body && typeof options.body === 'object' && !(options.body instanceof Buffer)) {
      reqOptions.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }

    const req = http.request(url, reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {}
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data,
          json
        });
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(5001, () => {
      baseUrl = 'http://localhost:5001';
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => {
    server.close(resolve);
  });
});

test('1. System Health Endpoint', async () => {
  const res = await request('/health');
  assert.equal(res.status, 200);
  assert.equal(res.json.status, 'healthy');
  assert.ok(res.json.uptime >= 0);
});

test('2. Public Content API returns seeded sections and settings', async () => {
  const res = await request('/api/public/content');
  assert.equal(res.status, 200);
  assert.equal(res.json.success, true);
  assert.ok(res.json.data.content.hero);
  assert.equal(res.json.data.settings.siteName, 'RAJ PIPE PAPAD');
  assert.equal(res.json.data.settings.whatsapp, '917870982804');
});

test('3. Public Products API returns published items', async () => {
  const res = await request('/api/public/products');
  assert.equal(res.status, 200);
  assert.equal(res.json.success, true);
  assert.ok(Array.isArray(res.json.data));
  assert.ok(res.json.data.length >= 3);
  assert.ok(res.json.data.some(p => p.name.includes('Bhindi Papad')));
});

test('4. Dynamic SEO endpoints (/sitemap.xml and /robots.txt)', async () => {
  const sitemapRes = await request('/sitemap.xml');
  assert.equal(sitemapRes.status, 200);
  assert.ok(sitemapRes.data.includes('<urlset'));

  const robotsRes = await request('/robots.txt');
  assert.equal(robotsRes.status, 200);
  assert.ok(robotsRes.data.includes('User-agent'));
});

test('5. Public Enquiry Submission with Validation & WhatsApp URL generation', async () => {
  // Test invalid payload
  const badRes = await request('/api/public/enquiry', {
    method: 'POST',
    body: { name: 'A' } // Missing phone, city, product
  });
  assert.equal(badRes.status, 400);
  assert.equal(badRes.json.success, false);

  // Test valid payload
  const goodRes = await request('/api/public/enquiry', {
    method: 'POST',
    body: {
      name: 'Ramesh Gupta',
      phone: '+91 98765 43210',
      business: 'Gupta Traders',
      city: 'Muzaffarpur, Bihar',
      product: 'Pipe / Bhindi Papad',
      quantity: '501–1,000 kg',
      packaging: 'Loose bulk packaging',
      message: 'Need 1 tonne bulk shipment to Muzaffarpur.'
    }
  });

  assert.equal(goodRes.status, 201);
  assert.equal(goodRes.json.success, true);
  assert.ok(goodRes.json.whatsappUrl.includes('wa.me/917870982804'));
  createdEnquiryId = goodRes.json.enquiryId;
});

test('6. Authentication Flow: Invalid and Valid Admin Login', async () => {
  // Invalid login
  const badLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@rajpipepapad.com', password: 'WrongPassword' }
  });
  assert.equal(badLogin.status, 401);

  // Valid login
  const goodLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@rajpipepapad.com', password: 'Admin@12345' }
  });
  assert.equal(goodLogin.status, 200);
  assert.equal(goodLogin.json.success, true);
  assert.ok(goodLogin.json.token);
  assert.equal(goodLogin.json.user.email, 'admin@rajpipepapad.com');
  authToken = goodLogin.json.token;
});

test('7. Protected CMS routes reject unauthorized requests', async () => {
  const res = await request('/api/cms/content');
  assert.equal(res.status, 401);
});

test('8. Protected CMS routes accept authenticated requests', async () => {
  const res = await request('/api/cms/content', {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.equal(res.status, 200);
  assert.equal(res.json.success, true);
});

test('9. Product CRUD operations', async () => {
  // Create product
  const createRes = await request('/api/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${authToken}` },
    body: {
      name: 'Test Triangle Fryums',
      category: 'Snack Shapes',
      artEmoji: '🔺',
      shapes: 'Triangles',
      colors: 'Yellow, Green',
      packSizes: '10 kg bag',
      moq: '25 kg',
      status: 'published',
      featured: false
    }
  });
  assert.equal(createRes.status, 201);
  assert.equal(createRes.json.success, true);
  createdProductId = createRes.json.data.id;

  // Update product
  const updateRes = await request(`/api/products/${createdProductId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${authToken}` },
    body: {
      name: 'Test Triangle Fryums Updated',
      category: 'Snack Shapes',
      moq: '30 kg'
    }
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.json.data.name, 'Test Triangle Fryums Updated');

  // Delete product
  const deleteRes = await request(`/api/products/${createdProductId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.equal(deleteRes.status, 200);
  assert.equal(deleteRes.json.success, true);
});

test('10. Enquiry Management: review, update status, and CSV export', async () => {
  // Update status of enquiry created in test 5
  const updateRes = await request(`/api/enquiries/${createdEnquiryId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${authToken}` },
    body: {
      status: 'Contacted',
      adminNotes: 'Spoke with Ramesh. Rates shared on WhatsApp.'
    }
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.json.data.status, 'Contacted');

  // CSV Export
  const exportRes = await request('/api/enquiries/export?format=csv', {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.equal(exportRes.status, 200);
  assert.ok(exportRes.headers['content-type'].includes('text/csv'));
  assert.ok(exportRes.data.includes('Ramesh Gupta'));
});

test('11. Notifications management', async () => {
  const listRes = await request('/api/notifications', {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.equal(listRes.status, 200);
  assert.ok(listRes.json.data.length > 0);

  const markAllRes = await request('/api/notifications/mark-all-read', {
    method: 'POST',
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.equal(markAllRes.status, 200);
});

test('12. Footer Section CMS Update', async () => {
  const footerRes = await request('/api/cms/content/footer', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${authToken}` },
    body: {
      about: 'Updated wholesale fryums manufacturing text.',
      address: 'Barbigha, Sheikhpura, Bihar - 811101',
      phone: '+91 78709 82804',
      email: 'sales@rajpipepapad.com',
      copyright: 'RAJ PIPE PAPAD'
    }
  });
  assert.equal(footerRes.status, 200);
  assert.equal(footerRes.json.success, true);
  assert.equal(footerRes.json.data.email, 'sales@rajpipepapad.com');
});

test('13. Product Reorder & Social Settings Update', async () => {
  // Reorder test
  const prodsRes = await request('/api/products', {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.equal(prodsRes.status, 200);
  const ids = prodsRes.json.data.map(p => p.id);
  const reversedIds = [...ids].reverse();

  const reorderRes = await request('/api/products/reorder', {
    method: 'POST',
    headers: { Authorization: `Bearer ${authToken}` },
    body: { orderIds: reversedIds }
  });
  assert.equal(reorderRes.status, 200);
  assert.equal(reorderRes.json.success, true);

  // Settings with social links
  const settingsRes = await request('/api/settings/general', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${authToken}` },
    body: {
      siteName: 'RAJ PIPE PAPAD',
      socialLinks: {
        facebook: 'https://facebook.com/rajpipepapad',
        instagram: 'https://instagram.com/rajpipepapad'
      }
    }
  });
  assert.equal(settingsRes.status, 200);
  assert.equal(settingsRes.json.data.socialLinks.facebook, 'https://facebook.com/rajpipepapad');
});
