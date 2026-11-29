(function() {
  'use strict';

  // Global State
  const state = {
    token: localStorage.getItem('raj_cms_token') || null,
    user: JSON.parse(localStorage.getItem('raj_cms_user') || 'null'),
    activeTab: 'dashboard',
    stats: {},
    content: {},
    products: [],
    enquiries: [],
    media: [],
    users: [],
    settings: {},
    seo: {},
    notifications: [],
    auditLogs: [],
    unreadNotifs: 0
  };

  // DOM Elements
  const appContainer = document.getElementById('adminApp');
  const loginOverlay = document.getElementById('loginOverlay');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');

  // API Client Helper
  async function api(endpoint, options = {}) {
    const headers = options.headers || {};
    if (state.token) {
      headers['Authorization'] = `Bearer ${state.token}`;
    }
    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    try {
      const res = await fetch(endpoint, { ...options, headers });
      if (res.status === 401) {
        logout('Session expired. Please log in again.');
        throw new Error('Unauthorized');
      }
      const data = await res.json();
      return { ok: res.ok, status: res.status, data };
    } catch (err) {
      if (err.message !== 'Unauthorized') {
        showToast(err.message || 'Network request failed', 'error');
      }
      throw err;
    }
  }

  // Toast System
  function showToast(message, type = 'success') {
    let container = document.getElementById('adminToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'adminToastContainer';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `admin-toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✓' : '⚠'}</span> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => toast.remove(), 250);
    }, 4000);
  }

  // Modal System
  window.openModal = function(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  };

  window.closeModal = function(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  };

  // Auth Functions
  function initAuth() {
    if (!state.token || !state.user) {
      loginOverlay.style.display = 'flex';
    } else {
      loginOverlay.style.display = 'none';
      setupUI();
      loadActiveTab();
      fetchNotifications();
    }
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginError.style.display = 'none';
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;

      const submitBtn = loginForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in...';

      try {
        const { ok, data } = await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        if (ok && data.success) {
          state.token = data.token;
          state.user = data.user;
          localStorage.setItem('raj_cms_token', data.token);
          localStorage.setItem('raj_cms_user', JSON.stringify(data.user));
          loginOverlay.style.display = 'none';
          showToast(`Welcome back, ${data.user.fullName}!`, 'success');
          setupUI();
          loadActiveTab();
          fetchNotifications();
        } else {
          loginError.textContent = data.message || 'Login failed.';
          loginError.style.display = 'block';
        }
      } catch (err) {
        loginError.textContent = 'Network or server error during login.';
        loginError.style.display = 'block';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In to CMS';
      }
    });
  }

  function logout(msg) {
    state.token = null;
    state.user = null;
    localStorage.removeItem('raj_cms_token');
    localStorage.removeItem('raj_cms_user');
    loginOverlay.style.display = 'flex';
    if (msg) showToast(msg, 'error');
  }

  window.logout = logout;

  // Setup UI Shell
  function setupUI() {
    const userNameEl = document.getElementById('currentUserName');
    const userRoleEl = document.getElementById('currentUserRole');
    const userAvatarEl = document.getElementById('currentUserAvatar');

    if (userNameEl) userNameEl.textContent = state.user.fullName;
    if (userRoleEl) userRoleEl.textContent = state.user.role;
    if (userAvatarEl) userAvatarEl.textContent = state.user.fullName.charAt(0).toUpperCase();

    // Setup Nav Items
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const tab = item.dataset.tab;
        if (!tab) return;
        switchTab(tab);
      });
    });

    // Mobile drawer toggle
    const menuToggleBtn = document.getElementById('menuToggleBtn');
    const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');
    const sidebar = document.querySelector('.admin-sidebar');

    if (menuToggleBtn && sidebar) {
      menuToggleBtn.addEventListener('click', () => sidebar.classList.add('open'));
    }
    if (sidebarCloseBtn && sidebar) {
      sidebarCloseBtn.addEventListener('click', () => sidebar.classList.remove('open'));
    }
  }

  function switchTab(tab) {
    state.activeTab = tab;
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.tab === tab);
    });

    const pageTitle = document.getElementById('pageTitle');
    const titles = {
      dashboard: 'Dashboard Overview',
      pages: 'Website Content & Sections CMS',
      products: 'Products & Fryums Catalogue',
      enquiries: 'Wholesale & Distributor Enquiries',
      media: 'Media & File Library',
      users: 'Team & Role Permissions',
      seo: 'Search Engine Optimization (SEO)',
      settings: 'Website & Contact Settings',
      notifications: 'Notification Center',
      audit: 'Audit & Activity History'
    };
    if (pageTitle) pageTitle.textContent = titles[tab] || 'CMS Management';

    // Close mobile sidebar if open
    const sidebar = document.querySelector('.admin-sidebar');
    if (sidebar) sidebar.classList.remove('open');

    loadActiveTab();
  }
  window.switchTab = switchTab;

  // Tab Loader Router
  async function loadActiveTab() {
    const mainView = document.getElementById('adminContentView');
    if (!mainView) return;

    mainView.innerHTML = `
      <div style="padding: 40px; text-align: center; color: var(--admin-text-muted);">
        <div style="font-size: 32px; margin-bottom: 12px;">⏳</div>
        <div>Loading ${state.activeTab}...</div>
      </div>
    `;

    try {
      switch (state.activeTab) {
        case 'dashboard':
          await renderDashboard(mainView);
          break;
        case 'pages':
          await renderPagesCMS(mainView);
          break;
        case 'products':
          await renderProductsCMS(mainView);
          break;
        case 'enquiries':
          await renderEnquiriesCMS(mainView);
          break;
        case 'media':
          await renderMediaCMS(mainView);
          break;
        case 'users':
          await renderUsersCMS(mainView);
          break;
        case 'seo':
          await renderSeoCMS(mainView);
          break;
        case 'settings':
          await renderSettingsCMS(mainView);
          break;
        case 'notifications':
          await renderNotificationsCMS(mainView);
          break;
        case 'audit':
          await renderAuditCMS(mainView);
          break;
        default:
          await renderDashboard(mainView);
      }
    } catch (err) {
      mainView.innerHTML = `
        <div class="card-panel">
          <div class="panel-body" style="text-align: center; color: var(--admin-danger); padding: 40px;">
            <h3>Error loading module</h3>
            <p>${err.message}</p>
            <button class="btn-primary" onclick="switchTab('${state.activeTab}')">Retry</button>
          </div>
        </div>
      `;
    }
  }

  // 1. DASHBOARD MODULE
  async function renderDashboard(container) {
    const [statsRes, enqRes] = await Promise.all([
      api('/api/cms/stats'),
      api('/api/enquiries?limit=5')
    ]);

    const stats = (statsRes.ok && statsRes.data.data) || {};
    const recentEnquiries = (enqRes.ok && enqRes.data.items) || [];

    container.innerHTML = `
      <!-- Stats Grid -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon green">🍟</div>
          <div class="stat-info">
            <span class="stat-value">${stats.totalProducts || 0}</span>
            <span class="stat-label">Active Products</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon gold">📨</div>
          <div class="stat-info">
            <span class="stat-value">${stats.newEnquiries || 0}</span>
            <span class="stat-label">New Wholesale Quotes</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue">📦</div>
          <div class="stat-info">
            <span class="stat-value">${stats.totalEnquiries || 0}</span>
            <span class="stat-label">Total Leads</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon red">🖼</div>
          <div class="stat-info">
            <span class="stat-value">${stats.totalMedia || 0}</span>
            <span class="stat-label">Media Files</span>
          </div>
        </div>
      </div>

      <!-- Quick Actions Bar -->
      <div class="card-panel" style="margin-bottom: 24px;">
        <div class="panel-body" style="display: flex; gap: 12px; flex-wrap: wrap; align-items: center; justify-content: space-between;">
          <div style="font-weight: 700; color: var(--admin-dark);">⚡ Quick Shortcuts:</div>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button class="btn-primary" onclick="openNewProductModal()">+ Add New Product</button>
            <button class="btn-secondary" onclick="switchTab('pages')">✏ Edit Hero & Texts</button>
            <button class="btn-secondary" onclick="exportEnquiries('csv')">📥 Export Enquiries (CSV)</button>
            <a href="/" target="_blank" class="btn-secondary">🌐 View Live Website ↗</a>
          </div>
        </div>
      </div>

      <!-- Recent Enquiries -->
      <div class="card-panel">
        <div class="panel-header">
          <h3 class="panel-title">Recent Wholesale & Distributor Enquiries</h3>
          <button class="btn-secondary btn-sm" onclick="switchTab('enquiries')">View All Enquiries →</button>
        </div>
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Client Name</th>
                <th>City</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${recentEnquiries.length === 0 ? `
                <tr><td colspan="7" style="text-align: center; padding: 24px;">No enquiries received yet.</td></tr>
              ` : recentEnquiries.map(e => `
                <tr>
                  <td>${new Date(e.createdAt).toLocaleDateString()}</td>
                  <td><strong>${e.name}</strong><br><small style="color:var(--admin-text-muted)">${e.phone}</small></td>
                  <td>${e.city}</td>
                  <td>${e.product}</td>
                  <td>${e.quantity}</td>
                  <td><span class="badge ${e.status.toLowerCase().replace(/\s+/g, '-')}">${e.status}</span></td>
                  <td>
                    <button class="btn-secondary btn-sm" onclick="viewEnquiryDetail('${e.id}')">View</button>
                    <a class="btn-primary btn-sm" href="https://wa.me/${e.phone.replace(/[^0-9]/g, '')}?text=Namaste%20${encodeURIComponent(e.name)}%2C%20regarding%20your%20RAJ%20PIPE%20PAPAD%20quotation%20request..." target="_blank" rel="noopener">WhatsApp</a>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 2. PAGES CONTENT CMS MODULE
  async function renderPagesCMS(container) {
    const { ok, data } = await api('/api/cms/content');
    const content = (ok && data.data) || {};
    state.content = content;

    container.innerHTML = `
      <div class="card-panel">
        <div class="panel-header">
          <h3 class="panel-title">Manage Website Sections</h3>
          <div class="panel-actions">
            <button class="btn-secondary" onclick="resetSectionContent('hero')">Reset Hero</button>
            <button class="btn-primary" onclick="saveAllContent()">💾 Save & Publish Changes</button>
          </div>
        </div>
        <div class="panel-body">
          <!-- Accordion or Section Tabs -->
          <div style="display: flex; gap: 8px; margin-bottom: 24px; border-bottom: 1px solid var(--admin-border); padding-bottom: 12px; overflow-x: auto;">
            <button class="btn-secondary btn-sm active" onclick="showSectionForm('heroForm')">Hero Section</button>
            <button class="btn-secondary btn-sm" onclick="showSectionForm('headerForm')">Header & Nav</button>
            <button class="btn-secondary btn-sm" onclick="showSectionForm('trustForm')">Trust Badges</button>
            <button class="btn-secondary btn-sm" onclick="showSectionForm('bulkForm')">Bulk Orders Section</button>
            <button class="btn-secondary btn-sm" onclick="showSectionForm('whyUsForm')">Why Us Cards</button>
            <button class="btn-secondary btn-sm" onclick="showSectionForm('distributorForm')">Distributor Banner</button>
            <button class="btn-secondary btn-sm" onclick="showSectionForm('footerForm')">Footer Information</button>
          </div>

          <!-- Hero Section Form -->
          <form id="heroForm" class="content-section-form">
            <h4 style="margin: 0 0 16px; color: var(--admin-dark);">Hero Section Details</h4>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
              <div class="form-group">
                <label>Eyebrow Tagline</label>
                <input class="form-control" id="heroEyebrow" value="${escapeHtml(content.hero?.eyebrow || '')}">
              </div>
              <div class="form-group">
                <label>Hero Bowl Emoji / Art</label>
                <input class="form-control" id="heroArtEmoji" value="${escapeHtml(content.hero?.artEmoji || '🥣')}">
              </div>
              <div class="form-group">
                <label>Title Line 1</label>
                <input class="form-control" id="heroTitleLine1" value="${escapeHtml(content.hero?.titleLine1 || 'RAJ PIPE')}">
              </div>
              <div class="form-group">
                <label>Title Highlight Text</label>
                <input class="form-control" id="heroTitleHighlight" value="${escapeHtml(content.hero?.titleHighlight || 'PAPAD')}">
              </div>
              <div class="form-group" style="grid-column: 1 / -1;">
                <label>Subtitle / Secondary Heading</label>
                <input class="form-control" id="heroSubtitle" value="${escapeHtml(content.hero?.subtitle || '')}">
              </div>
              <div class="form-group" style="grid-column: 1 / -1;">
                <label>Hero Description Paragraph</label>
                <textarea class="form-control" id="heroDescription">${escapeHtml(content.hero?.description || '')}</textarea>
              </div>
              <div class="form-group">
                <label>Tag Badge (Top Right of Art)</label>
                <textarea class="form-control" style="min-height: 60px;" id="heroBadgeTag">${escapeHtml(content.hero?.badgeTag || '')}</textarea>
              </div>
              <div class="form-group">
                <label>Note Badge (Bottom Left of Art)</label>
                <input class="form-control" id="heroBadgeNote" value="${escapeHtml(content.hero?.badgeNote || '')}">
              </div>
              <div class="form-group" style="grid-column: 1 / -1;">
                <label>Notice / Factory Origin Footer</label>
                <input class="form-control" id="heroNotice" value="${escapeHtml(content.hero?.notice || '')}">
              </div>
            </div>
            <button type="button" class="btn-primary" style="margin-top: 12px;" onclick="saveSection('hero')">Save Hero Section</button>
          </form>

          <!-- Header & Navigation Form -->
          <form id="headerForm" class="content-section-form" style="display: none;">
            <h4 style="margin: 0 0 16px; color: var(--admin-dark);">Header & Navigation</h4>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
              <div class="form-group">
                <label>Brand Name</label>
                <input class="form-control" id="headerBrandName" value="${escapeHtml(content.header?.brandName || 'RAJ PIPE PAPAD')}">
              </div>
              <div class="form-group">
                <label>Brand Tagline</label>
                <input class="form-control" id="headerBrandTagline" value="${escapeHtml(content.header?.brandTagline || '')}">
              </div>
              <div class="form-group">
                <label>Brand Emoji Icon</label>
                <input class="form-control" id="headerBrandEmoji" value="${escapeHtml(content.header?.brandEmoji || '🌿')}">
              </div>
              <div class="form-group">
                <label>Header CTA Button Text</label>
                <input class="form-control" id="headerCtaText" value="${escapeHtml(content.header?.ctaText || 'WhatsApp Us ↗')}">
              </div>
            </div>
            <button type="button" class="btn-primary" style="margin-top: 12px;" onclick="saveSection('header')">Save Header Section</button>
          </form>

          <!-- Trust Badges Form -->
          <form id="trustForm" class="content-section-form" style="display: none;">
            <h4 style="margin: 0 0 16px; color: var(--admin-dark);">4 Trust Indicators</h4>
            <div id="trustPointsList" style="display: grid; gap: 12px;">
              ${(content.trustPoints || []).map((tp, idx) => `
                <div style="display: flex; gap: 12px; align-items: center; background: #f9fbf9; padding: 12px; border-radius: 8px; border: 1px solid var(--admin-border);">
                  <input class="form-control" style="width: 70px;" id="tp_num_${idx}" value="${escapeHtml(tp.num)}">
                  <input class="form-control" style="flex-grow: 1;" id="tp_text_${idx}" value="${escapeHtml(tp.text)}">
                </div>
              `).join('')}
            </div>
            <button type="button" class="btn-primary" style="margin-top: 16px;" onclick="saveTrustPoints()">Save Trust Badges</button>
          </form>

          <!-- Bulk Orders Section Form -->
          <form id="bulkForm" class="content-section-form" style="display: none;">
            <h4 style="margin: 0 0 16px; color: var(--admin-dark);">Bulk Section Headlines & Checklist</h4>
            <div class="form-group">
              <label>Eyebrow</label>
              <input class="form-control" id="bulkEyebrow" value="${escapeHtml(content.bulkSection?.eyebrow || '')}">
            </div>
            <div class="form-group">
              <label>Section Title</label>
              <input class="form-control" id="bulkTitle" value="${escapeHtml(content.bulkSection?.title || '')}">
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea class="form-control" id="bulkDescription">${escapeHtml(content.bulkSection?.description || '')}</textarea>
            </div>
            <div class="form-group">
              <label>Tick Points (One per line)</label>
              <textarea class="form-control" id="bulkTicks" style="min-height: 110px;">${(content.bulkSection?.ticks || []).join('\n')}</textarea>
            </div>
            <button type="button" class="btn-primary" style="margin-top: 12px;" onclick="saveSection('bulkSection')">Save Bulk Section</button>
          </form>

          <!-- Why Us Form -->
          <form id="whyUsForm" class="content-section-form" style="display: none;">
            <h4 style="margin: 0 0 16px; color: var(--admin-dark);">Why Us Value Proposition Cards</h4>
            <div style="display: grid; gap: 16px;">
              ${(content.whyUs?.cards || []).map((c, i) => `
                <div style="background: #f8faf8; border: 1px solid var(--admin-border); padding: 16px; border-radius: 8px;">
                  <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                    <input class="form-control" style="width: 60px;" id="why_emoji_${i}" value="${escapeHtml(c.emoji || '📦')}">
                    <input class="form-control" style="flex-grow: 1;" id="why_title_${i}" value="${escapeHtml(c.title)}">
                  </div>
                  <textarea class="form-control" id="why_text_${i}">${escapeHtml(c.text)}</textarea>
                </div>
              `).join('')}
            </div>
            <button type="button" class="btn-primary" style="margin-top: 16px;" onclick="saveWhyUsCards()">Save Why Us Cards</button>
          </form>

          <!-- Distributor Banner Form -->
          <form id="distributorForm" class="content-section-form" style="display: none;">
            <h4 style="margin: 0 0 16px; color: var(--admin-dark);">Distributor Recruitment Banner</h4>
            <div class="form-group">
              <label>Eyebrow</label>
              <input class="form-control" id="distEyebrow" value="${escapeHtml(content.distributor?.eyebrow || '')}">
            </div>
            <div class="form-group">
              <label>Headline</label>
              <input class="form-control" id="distTitle" value="${escapeHtml(content.distributor?.title || '')}">
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea class="form-control" id="distDescription">${escapeHtml(content.distributor?.description || '')}</textarea>
            </div>
            <div class="form-group">
              <label>CTA Button Text</label>
              <input class="form-control" id="distCta" value="${escapeHtml(content.distributor?.ctaText || '')}">
            </div>
            <button type="button" class="btn-primary" style="margin-top: 12px;" onclick="saveSection('distributor')">Save Distributor Banner</button>
          </form>

          <!-- Footer Information Form -->
          <form id="footerForm" class="content-section-form" style="display: none;">
            <h4 style="margin: 0 0 16px; color: var(--admin-dark);">Footer Information & Contact</h4>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
              <div class="form-group" style="grid-column: 1 / -1;">
                <label>Footer About Paragraph</label>
                <textarea class="form-control" id="footerAbout">${escapeHtml(content.footer?.about || 'Wholesale and bulk enquiries for fryums and bhindi papad. Barbigha, Bihar, India.')}</textarea>
              </div>
              <div class="form-group">
                <label>Factory Address Line</label>
                <input class="form-control" id="footerAddress" value="${escapeHtml(content.footer?.address || 'Barbigha, Bihar, India')}">
              </div>
              <div class="form-group">
                <label>Phone / WhatsApp Contact</label>
                <input class="form-control" id="footerPhone" value="${escapeHtml(content.footer?.phone || '+91 78709 82804')}">
              </div>
              <div class="form-group">
                <label>Business Email</label>
                <input class="form-control" id="footerEmail" value="${escapeHtml(content.footer?.email || 'contact@rajpipepapad.com')}">
              </div>
              <div class="form-group">
                <label>Copyright Note</label>
                <input class="form-control" id="footerCopyright" value="${escapeHtml(content.footer?.copyright || 'RAJ PIPE PAPAD. All rights reserved.')}">
              </div>
            </div>
            <button type="button" class="btn-primary" style="margin-top: 12px;" onclick="saveSection('footer')">Save Footer Section</button>
          </form>
        </div>
      </div>
    `;
  }

  window.showSectionForm = function(formId) {
    document.querySelectorAll('.content-section-form').forEach(f => f.style.display = 'none');
    const target = document.getElementById(formId);
    if (target) target.style.display = 'block';
  };

  window.saveSection = async function(section) {
    let payload = {};
    if (section === 'hero') {
      payload = {
        eyebrow: document.getElementById('heroEyebrow').value,
        artEmoji: document.getElementById('heroArtEmoji').value,
        titleLine1: document.getElementById('heroTitleLine1').value,
        titleHighlight: document.getElementById('heroTitleHighlight').value,
        subtitle: document.getElementById('heroSubtitle').value,
        description: document.getElementById('heroDescription').value,
        badgeTag: document.getElementById('heroBadgeTag').value,
        badgeNote: document.getElementById('heroBadgeNote').value,
        notice: document.getElementById('heroNotice').value
      };
    } else if (section === 'header') {
      payload = {
        brandName: document.getElementById('headerBrandName').value,
        brandTagline: document.getElementById('headerBrandTagline').value,
        brandEmoji: document.getElementById('headerBrandEmoji').value,
        ctaText: document.getElementById('headerCtaText').value
      };
    } else if (section === 'bulkSection') {
      payload = {
        eyebrow: document.getElementById('bulkEyebrow').value,
        title: document.getElementById('bulkTitle').value,
        description: document.getElementById('bulkDescription').value,
        ticks: document.getElementById('bulkTicks').value.split('\n').filter(Boolean)
      };
    } else if (section === 'distributor') {
      payload = {
        eyebrow: document.getElementById('distEyebrow').value,
        title: document.getElementById('distTitle').value,
        description: document.getElementById('distDescription').value,
        ctaText: document.getElementById('distCta').value
      };
    } else if (section === 'footer') {
      payload = {
        about: document.getElementById('footerAbout').value,
        address: document.getElementById('footerAddress').value,
        phone: document.getElementById('footerPhone').value,
        email: document.getElementById('footerEmail').value,
        copyright: document.getElementById('footerCopyright').value
      };
    }

    const { ok, data } = await api(`/api/cms/content/${section}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });

    if (ok) {
      showToast(`Section '${section}' published successfully!`, 'success');
      notifyWebsiteUpdate();
    }
  };

  window.saveTrustPoints = async function() {
    const points = [];
    for (let i = 0; i < 4; i++) {
      const numEl = document.getElementById(`tp_num_${i}`);
      const textEl = document.getElementById(`tp_text_${i}`);
      if (numEl && textEl) {
        points.push({ id: `tp-${i+1}`, num: numEl.value, text: textEl.value, order: i+1, visible: true });
      }
    }
    const { ok } = await api('/api/cms/content/trustPoints', {
      method: 'PUT',
      body: JSON.stringify(points)
    });
    if (ok) {
      showToast('Trust badges updated successfully!', 'success');
      notifyWebsiteUpdate();
    }
  };

  window.saveWhyUsCards = async function() {
    const cards = [];
    for (let i = 0; i < 3; i++) {
      const em = document.getElementById(`why_emoji_${i}`);
      const ti = document.getElementById(`why_title_${i}`);
      const tx = document.getElementById(`why_text_${i}`);
      if (em && ti && tx) {
        cards.push({ id: `w-${i+1}`, emoji: em.value, title: ti.value, text: tx.value, order: i+1, visible: true });
      }
    }
    const { ok } = await api('/api/cms/content/whyUs', {
      method: 'PUT',
      body: JSON.stringify({ cards })
    });
    if (ok) {
      showToast('Why Us cards saved!', 'success');
      notifyWebsiteUpdate();
    }
  };

  window.resetSectionContent = async function(section) {
    if (!confirm(`Are you sure you want to reset '${section}' to default factory settings?`)) return;
    const { ok } = await api(`/api/cms/reset/${section}`, { method: 'POST' });
    if (ok) {
      showToast(`Section '${section}' has been reset to defaults.`, 'success');
      renderPagesCMS(document.getElementById('adminContentView'));
      notifyWebsiteUpdate();
    }
  };

  function notifyWebsiteUpdate() {
    localStorage.setItem('raj_cms_updated', Date.now().toString());
  }

  // 3. PRODUCTS CMS MODULE
  async function renderProductsCMS(container) {
    const { ok, data } = await api('/api/products');
    const products = (ok && data.data) || [];
    state.products = products;

    container.innerHTML = `
      <div class="card-panel">
        <div class="panel-header">
          <h3 class="panel-title">Product Catalogue (${products.length} Products)</h3>
          <button class="btn-primary" onclick="openNewProductModal()">+ Add New Product</button>
        </div>
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Art / Photo</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Shapes & Colors</th>
                <th>MOQ</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${products.map((p, idx) => `
                <tr>
                  <td>
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <strong>#${p.order || idx + 1}</strong>
                      <div style="display: flex; flex-direction: column; gap: 2px;">
                        <button type="button" style="border:none; background:#eee; cursor:pointer; font-size:10px; padding:2px 5px; border-radius:3px;" title="Move up" onclick="reorderProduct(${idx}, -1)" ${idx === 0 ? 'disabled style="opacity:0.3"' : ''}>▲</button>
                        <button type="button" style="border:none; background:#eee; cursor:pointer; font-size:10px; padding:2px 5px; border-radius:3px;" title="Move down" onclick="reorderProduct(${idx}, 1)" ${idx === products.length - 1 ? 'disabled style="opacity:0.3"' : ''}>▼</button>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style="width: 44px; height: 44px; border-radius: 8px; display: grid; place-items: center; background: ${p.artBg || '#eee'}; font-size: 20px;">
                      ${p.imageUrl ? `<img src="${p.imageUrl}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">` : p.artEmoji || '🥣'}
                    </div>
                  </td>
                  <td><strong>${escapeHtml(p.name)}</strong></td>
                  <td>${escapeHtml(p.category)}</td>
                  <td>${escapeHtml(p.shapes)}</td>
                  <td>${escapeHtml(p.moq)}</td>
                  <td><span class="badge ${p.status === 'published' ? 'published' : 'draft'}">${p.status}</span></td>
                  <td>
                    <button class="btn-secondary btn-sm" onclick="editProductModal('${p.id}')">Edit</button>
                    <button class="btn-danger btn-sm" onclick="deleteProductPrompt('${p.id}')">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.openNewProductModal = function() {
    document.getElementById('productId').value = '';
    document.getElementById('productName').value = '';
    document.getElementById('productCategory').value = 'Hollow Fryums';
    document.getElementById('productEmoji').value = '🟡🟥🟡';
    document.getElementById('productImageUrl').value = '';
    document.getElementById('productShortDesc').value = '';
    document.getElementById('productShapes').value = '';
    document.getElementById('productColors').value = '';
    document.getElementById('productPackSizes').value = '10 kg, 20 kg bulk bags';
    document.getElementById('productMoq').value = '50 kg';
    document.getElementById('productStatus').value = 'published';
    document.getElementById('productFeatured').checked = true;
    document.getElementById('productModalTitle').textContent = 'Add New Product';
    openModal('productModal');
  };

  window.editProductModal = function(id) {
    const prod = state.products.find(p => p.id === id);
    if (!prod) return;

    document.getElementById('productId').value = prod.id;
    document.getElementById('productName').value = prod.name;
    document.getElementById('productCategory').value = prod.category;
    document.getElementById('productEmoji').value = prod.artEmoji || '🥣';
    document.getElementById('productImageUrl').value = prod.imageUrl || '';
    document.getElementById('productShortDesc').value = prod.shortDesc || '';
    document.getElementById('productShapes').value = prod.shapes || '';
    document.getElementById('productColors').value = prod.colors || '';
    document.getElementById('productPackSizes').value = prod.packSizes || '';
    document.getElementById('productMoq').value = prod.moq || '';
    document.getElementById('productStatus').value = prod.status || 'published';
    document.getElementById('productFeatured').checked = !!prod.featured;
    document.getElementById('productModalTitle').textContent = 'Edit Product: ' + prod.name;
    openModal('productModal');
  };

  window.saveProductForm = async function() {
    const id = document.getElementById('productId').value;
    const payload = {
      name: document.getElementById('productName').value.trim(),
      category: document.getElementById('productCategory').value.trim(),
      artEmoji: document.getElementById('productEmoji').value.trim(),
      imageUrl: document.getElementById('productImageUrl').value.trim(),
      shortDesc: document.getElementById('productShortDesc').value.trim(),
      shapes: document.getElementById('productShapes').value.trim(),
      colors: document.getElementById('productColors').value.trim(),
      packSizes: document.getElementById('productPackSizes').value.trim(),
      moq: document.getElementById('productMoq').value.trim(),
      status: document.getElementById('productStatus').value,
      featured: document.getElementById('productFeatured').checked
    };

    if (!payload.name) {
      alert('Product name is required');
      return;
    }

    const endpoint = id ? `/api/products/${id}` : '/api/products';
    const method = id ? 'PUT' : 'POST';

    const { ok, data } = await api(endpoint, {
      method,
      body: JSON.stringify(payload)
    });

    if (ok) {
      showToast(id ? 'Product updated successfully.' : 'New product created.', 'success');
      closeModal('productModal');
      renderProductsCMS(document.getElementById('adminContentView'));
      notifyWebsiteUpdate();
    }
  };

  window.deleteProductPrompt = async function(id) {
    if (!confirm('Are you sure you want to permanently delete this product?')) return;
    const { ok } = await api(`/api/products/${id}`, { method: 'DELETE' });
    if (ok) {
      showToast('Product deleted.', 'success');
      renderProductsCMS(document.getElementById('adminContentView'));
      notifyWebsiteUpdate();
    }
  };

  window.reorderProduct = async function(index, direction) {
    const newIdx = index + direction;
    if (newIdx < 0 || newIdx >= state.products.length) return;

    const list = [...state.products];
    const temp = list[index];
    list[index] = list[newIdx];
    list[newIdx] = temp;

    const orderIds = list.map(p => p.id);
    const { ok } = await api('/api/products/reorder', {
      method: 'POST',
      body: JSON.stringify({ orderIds })
    });

    if (ok) {
      showToast('Products reordered.', 'success');
      renderProductsCMS(document.getElementById('adminContentView'));
      notifyWebsiteUpdate();
    }
  };

  // 4. ENQUIRIES CMS MODULE
  async function renderEnquiriesCMS(container) {
    const { ok, data } = await api('/api/enquiries');
    const enquiries = (ok && data.items) || [];
    state.enquiries = enquiries;

    container.innerHTML = `
      <div class="card-panel">
        <div class="panel-header">
          <h3 class="panel-title">All Customer & Wholesale Enquiries (${enquiries.length})</h3>
          <div class="panel-actions">
            <button class="btn-secondary btn-sm" onclick="exportEnquiries('csv')">📥 Export CSV</button>
            <button class="btn-secondary btn-sm" onclick="exportEnquiries('json')">Export JSON</button>
          </div>
        </div>
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Client Name & Phone</th>
                <th>Business Name</th>
                <th>Location</th>
                <th>Product & Qty</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${enquiries.length === 0 ? `
                <tr><td colspan="7" style="text-align: center; padding: 30px;">No enquiries found.</td></tr>
              ` : enquiries.map(e => `
                <tr>
                  <td>${new Date(e.createdAt).toLocaleDateString()}</td>
                  <td><strong>${escapeHtml(e.name)}</strong><br><a href="tel:${e.phone}" style="color:var(--admin-primary)">${escapeHtml(e.phone)}</a></td>
                  <td>${escapeHtml(e.business || 'N/A')}</td>
                  <td>${escapeHtml(e.city)}</td>
                  <td><strong>${escapeHtml(e.product)}</strong><br><small>${escapeHtml(e.quantity)}</small></td>
                  <td><span class="badge ${e.status.toLowerCase().replace(/\s+/g, '-')}">${e.status}</span></td>
                  <td>
                    <button class="btn-secondary btn-sm" onclick="viewEnquiryDetail('${e.id}')">Review</button>
                    <a class="btn-primary btn-sm" href="https://wa.me/${e.phone.replace(/[^0-9]/g, '')}?text=Namaste%20${encodeURIComponent(e.name)}%2C%20thank%20you%20for%20contacting%20RAJ%20PIPE%20PAPAD..." target="_blank" rel="noopener">WhatsApp</a>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.viewEnquiryDetail = function(id) {
    const e = state.enquiries.find(x => x.id === id);
    if (!e) return;

    document.getElementById('viewEnqId').value = e.id;
    document.getElementById('viewEnqName').textContent = e.name;
    document.getElementById('viewEnqPhone').textContent = e.phone;
    document.getElementById('viewEnqBusiness').textContent = e.business || 'None';
    document.getElementById('viewEnqCity').textContent = e.city;
    document.getElementById('viewEnqProduct').textContent = e.product;
    document.getElementById('viewEnqQuantity').textContent = e.quantity;
    document.getElementById('viewEnqPackaging').textContent = e.packaging;
    document.getElementById('viewEnqMessage').textContent = e.message || 'No additional note.';
    document.getElementById('viewEnqStatus').value = e.status;
    document.getElementById('viewEnqNotes').value = e.adminNotes || '';
    document.getElementById('viewEnqWaBtn').href = `https://wa.me/${e.phone.replace(/[^0-9]/g, '')}?text=Namaste%20${encodeURIComponent(e.name)}%2C%20thank%20you%20for%20contacting%20RAJ%20PIPE%20PAPAD...`;

    openModal('enquiryDetailModal');
  };

  window.saveEnquiryStatus = async function() {
    const id = document.getElementById('viewEnqId').value;
    const status = document.getElementById('viewEnqStatus').value;
    const adminNotes = document.getElementById('viewEnqNotes').value;

    const { ok } = await api(`/api/enquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNotes })
    });

    if (ok) {
      showToast('Enquiry updated.', 'success');
      closeModal('enquiryDetailModal');
      renderEnquiriesCMS(document.getElementById('adminContentView'));
    }
  };

  window.exportEnquiries = function(format = 'csv') {
    const url = `/api/enquiries/export?format=${format}&token=${state.token}`;
    window.open(url, '_blank');
  };

  // 5. MEDIA LIBRARY CMS MODULE
  async function renderMediaCMS(container) {
    const { ok, data } = await api('/api/media');
    const media = (ok && data.data) || [];
    state.media = media;

    container.innerHTML = `
      <div class="card-panel">
        <div class="panel-header">
          <h3 class="panel-title">Media & File Library</h3>
        </div>
        <div class="panel-body">
          <div class="dropzone" id="mediaDropzone" onclick="document.getElementById('mediaFileInput').click()">
            <div style="font-size: 36px; margin-bottom: 8px;">📁</div>
            <div style="font-weight: 700; color: var(--admin-dark);">Click or Drag & Drop Images/Videos to Upload</div>
            <div style="font-size: 13px; color: var(--admin-text-muted); margin-top: 4px;">Supports JPG, PNG, WEBP, GIF, SVG, MP4 (Max 15MB)</div>
            <input type="file" id="mediaFileInput" style="display: none;" accept="image/*,video/*" onchange="handleFileUpload(this.files[0])">
          </div>

          <div class="media-grid">
            ${media.length === 0 ? `
              <div style="grid-column: 1 / -1; text-align: center; color: var(--admin-text-muted); padding: 30px;">
                No media files uploaded yet. Upload your first product image above!
              </div>
            ` : media.map(m => `
              <div class="media-item-card">
                <div class="media-thumb">
                  ${m.mimeType && m.mimeType.startsWith('image') ? `
                    <img src="${m.url}" alt="${m.originalName}">
                  ` : `
                    <span style="font-size: 32px;">📄</span>
                  `}
                </div>
                <div class="media-meta">
                  <div class="media-title" title="${m.originalName}">${escapeHtml(m.originalName)}</div>
                  <div class="media-size">${(m.size / 1024).toFixed(1)} KB</div>
                  <div style="margin-top: 8px; display: flex; gap: 6px;">
                    <button class="btn-secondary btn-sm" style="flex-grow: 1;" onclick="copyToClipboard('${m.url}')">Copy URL</button>
                    <button class="btn-danger btn-sm" onclick="deleteMediaPrompt('${m.id}')">×</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  window.handleFileUpload = async function(file) {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);

    showToast('Uploading file...', 'info');
    const { ok } = await api('/api/media/upload', {
      method: 'POST',
      body: formData
    });

    if (ok) {
      showToast('File uploaded successfully!', 'success');
      renderMediaCMS(document.getElementById('adminContentView'));
    }
  };

  window.copyToClipboard = function(text) {
    navigator.clipboard.writeText(text);
    showToast('URL copied to clipboard!', 'success');
  };

  window.deleteMediaPrompt = async function(id) {
    if (!confirm('Are you sure you want to delete this media item?')) return;
    const { ok } = await api(`/api/media/${id}`, { method: 'DELETE' });
    if (ok) {
      showToast('Media removed.', 'success');
      renderMediaCMS(document.getElementById('adminContentView'));
    }
  };

  // 6. USER MANAGEMENT MODULE
  async function renderUsersCMS(container) {
    const { ok, data } = await api('/api/users');
    const users = (ok && data.data) || [];
    state.users = users;

    container.innerHTML = `
      <div class="card-panel">
        <div class="panel-header">
          <h3 class="panel-title">Team & Role Permissions (${users.length} Users)</h3>
          <button class="btn-primary" onclick="openModal('userModal')">+ Add Team Member</button>
        </div>
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(u => `
                <tr>
                  <td><strong>${escapeHtml(u.fullName)}</strong></td>
                  <td>${escapeHtml(u.email)}</td>
                  <td><span class="badge ${u.role === 'admin' ? 'published' : 'new'}">${u.role}</span></td>
                  <td><span class="badge ${u.status === 'active' ? 'active' : 'suspended'}">${u.status}</span></td>
                  <td>${u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}</td>
                  <td>
                    ${u.id !== state.user.id ? `
                      <button class="btn-secondary btn-sm" onclick="toggleUserStatus('${u.id}', '${u.status === 'active' ? 'suspended' : 'active'}')">
                        ${u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                      <button class="btn-danger btn-sm" onclick="deleteUserPrompt('${u.id}')">Remove</button>
                    ` : '<span style="color:var(--admin-text-muted)">Current User</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.saveNewUser = async function() {
    const fullName = document.getElementById('newUserName').value.trim();
    const email = document.getElementById('newUserEmail').value.trim();
    const password = document.getElementById('newUserPassword').value;
    const role = document.getElementById('newUserRole').value;

    if (!fullName || !email || !password) {
      alert('All fields are required.');
      return;
    }

    const { ok } = await api('/api/users', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password, role })
    });

    if (ok) {
      showToast('Team member created successfully.', 'success');
      closeModal('userModal');
      renderUsersCMS(document.getElementById('adminContentView'));
    }
  };

  window.toggleUserStatus = async function(id, newStatus) {
    const { ok } = await api(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: newStatus })
    });
    if (ok) {
      showToast(`User status set to ${newStatus}.`, 'success');
      renderUsersCMS(document.getElementById('adminContentView'));
    }
  };

  window.deleteUserPrompt = async function(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    const { ok } = await api(`/api/users/${id}`, { method: 'DELETE' });
    if (ok) {
      showToast('User removed.', 'success');
      renderUsersCMS(document.getElementById('adminContentView'));
    }
  };

  // 7. SEO MODULE
  async function renderSeoCMS(container) {
    const { ok, data } = await api('/api/settings');
    const seo = (ok && data.data.seo) || {};

    container.innerHTML = `
      <div class="card-panel">
        <div class="panel-header">
          <h3 class="panel-title">SEO & Metadata Management</h3>
          <a class="btn-secondary btn-sm" href="/sitemap.xml" target="_blank">View Live Sitemap.xml ↗</a>
        </div>
        <div class="panel-body">
          <div style="display: grid; gap: 16px;">
            <div class="form-group">
              <label>Meta Title (Browser Tab & Search Result)</label>
              <input class="form-control" id="seoMetaTitle" value="${escapeHtml(seo.metaTitle || '')}">
            </div>
            <div class="form-group">
              <label>Meta Description</label>
              <textarea class="form-control" id="seoMetaDesc">${escapeHtml(seo.metaDescription || '')}</textarea>
            </div>
            <div class="form-group">
              <label>Search Keywords (Comma separated)</label>
              <input class="form-control" id="seoKeywords" value="${escapeHtml(seo.keywords || '')}">
            </div>
            <div class="form-group">
              <label>Canonical Production URL</label>
              <input class="form-control" id="seoCanonical" value="${escapeHtml(seo.canonicalUrl || '')}">
            </div>
            <div class="form-group">
              <label>Google Search Console Verification Meta Tag (or Code)</label>
              <input class="form-control" id="seoGoogleVerif" placeholder="e.g. google-site-verification=abc..." value="${escapeHtml(seo.googleSiteVerification || '')}">
            </div>
            <div class="form-group">
              <label>Robots.txt Content</label>
              <textarea class="form-control" style="font-family: monospace;" id="seoRobots">${escapeHtml(seo.robotsTxt || '')}</textarea>
            </div>
            <button class="btn-primary" style="justify-self: start;" onclick="saveSeoSettings()">Save SEO Configuration</button>
          </div>
        </div>
      </div>
    `;
  }

  window.saveSeoSettings = async function() {
    const payload = {
      metaTitle: document.getElementById('seoMetaTitle').value.trim(),
      metaDescription: document.getElementById('seoMetaDesc').value.trim(),
      keywords: document.getElementById('seoKeywords').value.trim(),
      canonicalUrl: document.getElementById('seoCanonical').value.trim(),
      googleSiteVerification: document.getElementById('seoGoogleVerif').value.trim(),
      robotsTxt: document.getElementById('seoRobots').value
    };

    const { ok } = await api('/api/settings/seo', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });

    if (ok) {
      showToast('SEO settings updated.', 'success');
    }
  };

  // 8. SETTINGS MODULE
  async function renderSettingsCMS(container) {
    const { ok, data } = await api('/api/settings');
    const settings = (ok && data.data.settings) || {};

    container.innerHTML = `
      <div class="card-panel">
        <div class="panel-header">
          <h3 class="panel-title">Business & Website Settings</h3>
        </div>
        <div class="panel-body">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div class="form-group">
              <label>Company / Brand Name</label>
              <input class="form-control" id="setSiteName" value="${escapeHtml(settings.siteName || '')}">
            </div>
            <div class="form-group">
              <label>WhatsApp Order Number (without +)</label>
              <input class="form-control" id="setWhatsapp" value="${escapeHtml(settings.whatsapp || '')}">
            </div>
            <div class="form-group">
              <label>Primary Phone</label>
              <input class="form-control" id="setPhone" value="${escapeHtml(settings.phone || '')}">
            </div>
            <div class="form-group">
              <label>Business Email</label>
              <input class="form-control" id="setEmail" value="${escapeHtml(settings.email || '')}">
            </div>
            <div class="form-group" style="grid-column: 1 / -1;">
              <label>Factory Address & Location</label>
              <input class="form-control" id="setAddress" value="${escapeHtml(settings.address || '')}">
            </div>
            <div class="form-group">
              <label>Working Hours</label>
              <input class="form-control" id="setHours" value="${escapeHtml(settings.businessHours || '')}">
            </div>
            <div class="form-group">
              <label>Copyright Disclaimer</label>
              <input class="form-control" id="setDisclaimer" value="${escapeHtml(settings.disclaimer || '')}">
            </div>
            <div class="form-group" style="grid-column: 1 / -1; margin-top: 10px;">
              <h4 style="margin: 0 0 10px; color: var(--admin-dark);">Social Media Links</h4>
            </div>
            <div class="form-group">
              <label>Facebook URL</label>
              <input class="form-control" id="setFb" placeholder="https://facebook.com/..." value="${escapeHtml(settings.socialLinks?.facebook || '')}">
            </div>
            <div class="form-group">
              <label>Instagram URL</label>
              <input class="form-control" id="setInsta" placeholder="https://instagram.com/..." value="${escapeHtml(settings.socialLinks?.instagram || '')}">
            </div>
            <div class="form-group">
              <label>YouTube URL</label>
              <input class="form-control" id="setYt" placeholder="https://youtube.com/..." value="${escapeHtml(settings.socialLinks?.youtube || '')}">
            </div>
            <div class="form-group">
              <label>LinkedIn URL</label>
              <input class="form-control" id="setLinkedin" placeholder="https://linkedin.com/..." value="${escapeHtml(settings.socialLinks?.linkedin || '')}">
            </div>
          </div>
          <button class="btn-primary" style="margin-top: 14px;" onclick="saveGeneralSettings()">Save Settings</button>
        </div>
      </div>
    `;
  }

  window.saveGeneralSettings = async function() {
    const payload = {
      siteName: document.getElementById('setSiteName').value.trim(),
      whatsapp: document.getElementById('setWhatsapp').value.trim(),
      phone: document.getElementById('setPhone').value.trim(),
      email: document.getElementById('setEmail').value.trim(),
      address: document.getElementById('setAddress').value.trim(),
      businessHours: document.getElementById('setHours').value.trim(),
      disclaimer: document.getElementById('setDisclaimer').value.trim(),
      socialLinks: {
        facebook: document.getElementById('setFb').value.trim(),
        instagram: document.getElementById('setInsta').value.trim(),
        youtube: document.getElementById('setYt').value.trim(),
        linkedin: document.getElementById('setLinkedin').value.trim()
      }
    };

    const { ok } = await api('/api/settings/general', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });

    if (ok) {
      showToast('Settings saved successfully.', 'success');
      notifyWebsiteUpdate();
    }
  };

  // 9. NOTIFICATIONS MODULE
  async function renderNotificationsCMS(container) {
    const { ok, data } = await api('/api/notifications');
    const notifs = (ok && data.data) || [];

    container.innerHTML = `
      <div class="card-panel">
        <div class="panel-header">
          <h3 class="panel-title">Notifications Center</h3>
          <button class="btn-secondary btn-sm" onclick="markAllNotifsRead()">Mark All Read</button>
        </div>
        <div class="panel-body">
          <div style="display: grid; gap: 12px;">
            ${notifs.length === 0 ? `
              <div style="text-align: center; color: var(--admin-text-muted); padding: 30px;">
                No notifications right now.
              </div>
            ` : notifs.map(n => `
              <div style="padding: 16px; border-radius: 8px; border: 1px solid var(--admin-border); background: ${n.read ? '#fff' : 'var(--admin-primary-light)'}; display: flex; justify-content: space-between; align-items: start;">
                <div>
                  <div style="font-weight: 700; color: var(--admin-dark); margin-bottom: 4px;">${escapeHtml(n.title)}</div>
                  <div style="font-size: 13.5px; color: var(--admin-text);">${escapeHtml(n.message)}</div>
                  <div style="font-size: 11.5px; color: var(--admin-text-muted); margin-top: 6px;">${new Date(n.createdAt).toLocaleString()}</div>
                </div>
                ${!n.read ? `
                  <button class="btn-secondary btn-sm" onclick="markNotifRead('${n.id}')">Mark Read</button>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  async function fetchNotifications() {
    try {
      const { ok, data } = await api('/api/notifications/unread-count');
      if (ok) {
        state.unreadNotifs = data.unreadCount || 0;
        const badge = document.getElementById('topbarNotifBadge');
        if (badge) {
          badge.textContent = state.unreadNotifs;
          badge.style.display = state.unreadNotifs > 0 ? 'grid' : 'none';
        }
      }
    } catch (e) {}
  }

  window.markNotifRead = async function(id) {
    await api(`/api/notifications/${id}/read`, { method: 'PATCH' });
    fetchNotifications();
    renderNotificationsCMS(document.getElementById('adminContentView'));
  };

  window.markAllNotifsRead = async function() {
    await api('/api/notifications/mark-all-read', { method: 'POST' });
    fetchNotifications();
    renderNotificationsCMS(document.getElementById('adminContentView'));
  };

  // 10. AUDIT LOGS MODULE
  async function renderAuditCMS(container) {
    const { ok, data } = await api('/api/audit');
    const logs = (ok && data.data) || [];

    container.innerHTML = `
      <div class="card-panel">
        <div class="panel-header">
          <h3 class="panel-title">System Audit & Activity Logs (${logs.length})</h3>
        </div>
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Action</th>
                <th>Module</th>
                <th>User</th>
                <th>Details</th>
                <th>IP Address</th>
              </tr>
            </thead>
            <tbody>
              ${logs.map(l => `
                <tr>
                  <td>${new Date(l.createdAt).toLocaleString()}</td>
                  <td><strong>${escapeHtml(l.action)}</strong></td>
                  <td>${escapeHtml(l.module)}</td>
                  <td>${escapeHtml(l.user)}</td>
                  <td>${escapeHtml(l.details)}</td>
                  <td><code>${escapeHtml(l.ip)}</code></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Utility
  function escapeHtml(str) {
    if (typeof str !== 'string') return str || '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Initial trigger
  initAuth();

})();
