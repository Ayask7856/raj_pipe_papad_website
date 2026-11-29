const fs = require('fs');
const path = require('path');
const { getSeedData } = require('./seedData');

class PersistentStorage {
  constructor() {
    this.dataDir = path.join(__dirname, '..', '..', 'data');
    this.dbFile = path.join(this.dataDir, 'db.json');
    this.backupFile = path.join(this.dataDir, 'db.backup.json');
    this.data = null;
    this.isWriting = false;
    this.writeQueue = [];
    this.init();
  }

  init() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }

    if (fs.existsSync(this.dbFile)) {
      try {
        const raw = fs.readFileSync(this.dbFile, 'utf8');
        this.data = JSON.parse(raw);
      } catch (err) {
        console.error('Error parsing db.json, attempting backup restore:', err);
        if (fs.existsSync(this.backupFile)) {
          const rawBackup = fs.readFileSync(this.backupFile, 'utf8');
          this.data = JSON.parse(rawBackup);
        } else {
          this.data = getSeedData();
          this.saveSync();
        }
      }
    } else {
      this.data = getSeedData();
      this.saveSync();
    }
  }

  saveSync() {
    try {
      const serialized = JSON.stringify(this.data, null, 2);
      // Write to temp file then rename for atomic write
      const tempFile = this.dbFile + '.tmp';
      fs.writeFileSync(tempFile, serialized, 'utf8');
      fs.renameSync(tempFile, this.dbFile);
      // Also update backup
      fs.writeFileSync(this.backupFile, serialized, 'utf8');
    } catch (err) {
      console.error('Failed to persist database to disk:', err);
    }
  }

  async persist() {
    this.saveSync();
  }

  // --- PRODUCTS ---
  async getProducts({ category, status, search, limit, page } = {}) {
    let list = [...(this.data.products || [])];
    if (category) {
      list = list.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    if (status) {
      list = list.filter(p => p.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => 
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.shortDesc && p.shortDesc.toLowerCase().includes(q)) ||
        (p.shapes && p.shapes.toLowerCase().includes(q))
      );
    }
    list.sort((a, b) => (a.order || 0) - (b.order || 0));

    if (limit && page) {
      const startIndex = (page - 1) * limit;
      const paginated = list.slice(startIndex, startIndex + limit);
      return { total: list.length, page, limit, items: paginated };
    }
    return list;
  }

  async getProductById(id) {
    return this.data.products.find(p => p.id === id) || null;
  }

  async createProduct(productData) {
    const id = 'prod-' + Date.now();
    const newProduct = {
      id,
      name: productData.name || 'New Product',
      slug: (productData.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: productData.category || 'General',
      artEmoji: productData.artEmoji || '🥣',
      imageUrl: productData.imageUrl || '',
      artBg: productData.artBg || 'linear-gradient(135deg,#fff1bc,#f5d56a)',
      shortDesc: productData.shortDesc || '',
      description: productData.description || '',
      shapes: productData.shapes || '',
      colors: productData.colors || '',
      packSizes: productData.packSizes || '',
      moq: productData.moq || '50 kg',
      priceRate: productData.priceRate || 'On enquiry',
      status: productData.status || 'published',
      featured: !!productData.featured,
      order: this.data.products.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.products.push(newProduct);
    await this.persist();
    return newProduct;
  }

  async updateProduct(id, updates) {
    const idx = this.data.products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    this.data.products[idx] = {
      ...this.data.products[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    await this.persist();
    return this.data.products[idx];
  }

  async deleteProduct(id) {
    const idx = this.data.products.findIndex(p => p.id === id);
    if (idx === -1) return false;
    this.data.products.splice(idx, 1);
    await this.persist();
    return true;
  }

  async reorderProducts(orderedIds) {
    orderedIds.forEach((id, index) => {
      const prod = this.data.products.find(p => p.id === id);
      if (prod) prod.order = index + 1;
    });
    await this.persist();
    return this.getProducts();
  }

  // --- CONTENT / SECTIONS ---
  async getContent() {
    return this.data.content;
  }

  async updateContentSection(sectionName, sectionData) {
    if (!this.data.content[sectionName]) {
      this.data.content[sectionName] = {};
    }
    this.data.content[sectionName] = {
      ...this.data.content[sectionName],
      ...sectionData
    };
    await this.persist();
    return this.data.content[sectionName];
  }

  async updateFullContent(allContent) {
    this.data.content = {
      ...this.data.content,
      ...allContent
    };
    await this.persist();
    return this.data.content;
  }

  // --- SETTINGS ---
  async getSettings() {
    return this.data.settings;
  }

  async updateSettings(updates) {
    this.data.settings = {
      ...this.data.settings,
      ...updates
    };
    await this.persist();
    return this.data.settings;
  }

  // --- SEO ---
  async getSEO() {
    return this.data.seo;
  }

  async updateSEO(updates) {
    this.data.seo = {
      ...this.data.seo,
      ...updates
    };
    await this.persist();
    return this.data.seo;
  }

  // --- ENQUIRIES ---
  async getEnquiries({ status, search, limit = 50, page = 1 } = {}) {
    let list = [...(this.data.enquiries || [])];
    if (status && status !== 'All') {
      list = list.filter(e => e.status.toLowerCase() === status.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(e => 
        (e.name && e.name.toLowerCase().includes(q)) ||
        (e.phone && e.phone.toLowerCase().includes(q)) ||
        (e.business && e.business.toLowerCase().includes(q)) ||
        (e.city && e.city.toLowerCase().includes(q)) ||
        (e.product && e.product.toLowerCase().includes(q))
      );
    }
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = list.length;
    const startIndex = (page - 1) * limit;
    const items = list.slice(startIndex, startIndex + limit);

    return { total, page, limit, items };
  }

  async getEnquiryById(id) {
    return this.data.enquiries.find(e => e.id === id) || null;
  }

  async createEnquiry(enquiryData) {
    const id = 'enq-' + Date.now();
    const newEnquiry = {
      id,
      name: enquiryData.name,
      phone: enquiryData.phone,
      business: enquiryData.business || 'Individual / Retailer',
      city: enquiryData.city,
      product: enquiryData.product,
      quantity: enquiryData.quantity,
      packaging: enquiryData.packaging,
      message: enquiryData.message || '',
      status: 'New',
      source: enquiryData.source || 'Website Bulk Enquiry',
      adminNotes: '',
      createdAt: new Date().toISOString()
    };
    this.data.enquiries.unshift(newEnquiry);

    // Also push a notification
    await this.createNotification({
      title: 'New Enquiry: ' + newEnquiry.name,
      message: `${newEnquiry.name} from ${newEnquiry.city} requested quotation for ${newEnquiry.product} (${newEnquiry.quantity}).`,
      type: 'enquiry',
      link: '/admin#enquiries'
    });

    await this.persist();
    return newEnquiry;
  }

  async updateEnquiryStatus(id, status, adminNotes) {
    const enquiry = this.data.enquiries.find(e => e.id === id);
    if (!enquiry) return null;
    if (status) enquiry.status = status;
    if (adminNotes !== undefined) enquiry.adminNotes = adminNotes;
    enquiry.updatedAt = new Date().toISOString();
    await this.persist();
    return enquiry;
  }

  async deleteEnquiry(id) {
    const idx = this.data.enquiries.findIndex(e => e.id === id);
    if (idx === -1) return false;
    this.data.enquiries.splice(idx, 1);
    await this.persist();
    return true;
  }

  // --- USERS ---
  async getUsers() {
    return (this.data.users || []).map(u => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      status: u.status,
      avatar: u.avatar,
      lastLogin: u.lastLogin,
      createdAt: u.createdAt
    }));
  }

  async getUserById(id) {
    return (this.data.users || []).find(u => u.id === id) || null;
  }

  async getUserByEmail(email) {
    return (this.data.users || []).find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async createUser(userData) {
    const id = 'usr-' + Date.now();
    const newUser = {
      id,
      fullName: userData.fullName,
      email: userData.email.toLowerCase(),
      role: userData.role || 'editor',
      passwordHash: userData.passwordHash,
      status: 'active',
      avatar: userData.avatar || '',
      lastLogin: null,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    await this.persist();
    return {
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
      role: newUser.role,
      status: newUser.status,
      avatar: newUser.avatar,
      createdAt: newUser.createdAt
    };
  }

  async updateUser(id, updates) {
    const user = (this.data.users || []).find(u => u.id === id);
    if (!user) return null;
    if (updates.fullName) user.fullName = updates.fullName;
    if (updates.email) user.email = updates.email.toLowerCase();
    if (updates.role) user.role = updates.role;
    if (updates.status) user.status = updates.status;
    if (updates.avatar !== undefined) user.avatar = updates.avatar;
    if (updates.passwordHash) user.passwordHash = updates.passwordHash;
    if (updates.lastLogin) user.lastLogin = updates.lastLogin;
    user.updatedAt = new Date().toISOString();
    await this.persist();
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
      avatar: user.avatar,
      lastLogin: user.lastLogin
    };
  }

  async deleteUser(id) {
    const idx = (this.data.users || []).findIndex(u => u.id === id);
    if (idx === -1) return false;
    this.data.users.splice(idx, 1);
    await this.persist();
    return true;
  }

  // --- MEDIA ---
  async getMedia() {
    return (this.data.media || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async addMedia(mediaItem) {
    const item = {
      id: 'med-' + Date.now(),
      fileName: mediaItem.fileName,
      originalName: mediaItem.originalName,
      url: mediaItem.url,
      mimeType: mediaItem.mimeType,
      size: mediaItem.size,
      createdAt: new Date().toISOString()
    };
    this.data.media.unshift(item);
    await this.persist();
    return item;
  }

  async deleteMedia(id) {
    const idx = (this.data.media || []).findIndex(m => m.id === id);
    if (idx === -1) return false;
    const item = this.data.media[idx];
    this.data.media.splice(idx, 1);
    await this.persist();
    return item;
  }

  // --- NOTIFICATIONS ---
  async getNotifications({ limit = 30 } = {}) {
    const list = [...(this.data.notifications || [])];
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list.slice(0, limit);
  }

  async getUnreadNotificationCount() {
    return (this.data.notifications || []).filter(n => !n.read).length;
  }

  async createNotification(notif) {
    const item = {
      id: 'notif-' + Date.now(),
      title: notif.title,
      message: notif.message,
      read: false,
      type: notif.type || 'info',
      link: notif.link || '/admin',
      createdAt: new Date().toISOString()
    };
    if (!this.data.notifications) this.data.notifications = [];
    this.data.notifications.unshift(item);
    if (this.data.notifications.length > 200) {
      this.data.notifications = this.data.notifications.slice(0, 200);
    }
    await this.persist();
    return item;
  }

  async markNotificationRead(id) {
    const notif = (this.data.notifications || []).find(n => n.id === id);
    if (!notif) return false;
    notif.read = true;
    await this.persist();
    return true;
  }

  async markAllNotificationsRead() {
    (this.data.notifications || []).forEach(n => { n.read = true; });
    await this.persist();
    return true;
  }

  async deleteNotification(id) {
    const idx = (this.data.notifications || []).findIndex(n => n.id === id);
    if (idx === -1) return false;
    this.data.notifications.splice(idx, 1);
    await this.persist();
    return true;
  }

  // --- AUDIT LOGS ---
  async getAuditLogs({ limit = 100 } = {}) {
    const list = [...(this.data.auditLogs || [])];
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list.slice(0, limit);
  }

  async logAudit({ action, module, user, details, ip }) {
    const log = {
      id: 'aud-' + Date.now(),
      action,
      module,
      user: user || 'Anonymous',
      details,
      ip: ip || '127.0.0.1',
      createdAt: new Date().toISOString()
    };
    if (!this.data.auditLogs) this.data.auditLogs = [];
    this.data.auditLogs.unshift(log);
    if (this.data.auditLogs.length > 500) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 500);
    }
    await this.persist();
    return log;
  }

  // --- STATS ---
  async getDashboardStats() {
    const totalProducts = (this.data.products || []).length;
    const totalEnquiries = (this.data.enquiries || []).length;
    const newEnquiries = (this.data.enquiries || []).filter(e => e.status === 'New').length;
    const totalMedia = (this.data.media || []).length;
    const totalUsers = (this.data.users || []).length;
    const unreadNotifications = await this.getUnreadNotificationCount();

    // Today's enquiries
    const today = new Date().toISOString().slice(0, 10);
    const todayEnquiries = (this.data.enquiries || []).filter(e => e.createdAt && e.createdAt.startsWith(today)).length;

    // Enquiries by product
    const productBreakdown = {};
    (this.data.enquiries || []).forEach(e => {
      productBreakdown[e.product] = (productBreakdown[e.product] || 0) + 1;
    });

    return {
      totalProducts,
      totalEnquiries,
      newEnquiries,
      todayEnquiries,
      totalMedia,
      totalUsers,
      unreadNotifications,
      productBreakdown,
      uptimeSeconds: process.uptime()
    };
  }
}

const storage = new PersistentStorage();
module.exports = storage;
