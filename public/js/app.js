(function() {
  'use strict';

  // State
  let siteContent = null;
  let siteProducts = [];

  // DOM Elements
  const navContainer = document.getElementById('nav');
  const menuBtn = document.getElementById('menuBtn');
  const orderForm = document.getElementById('orderForm');
  const yearSpan = document.getElementById('year');
  const toastContainer = document.getElementById('toastContainer') || createToastContainer();

  function createToastContainer() {
    const el = document.createElement('div');
    el.id = 'toastContainer';
    document.body.appendChild(el);
    return el;
  }

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✓' : '⚠'}</span> <span>${message}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => toast.remove(), 300);
    }, 4500);
  }

  // Navigation mobile toggle
  if (menuBtn && navContainer) {
    menuBtn.addEventListener('click', () => {
      navContainer.classList.toggle('open');
    });

    document.querySelectorAll('nav.main-nav a').forEach(link => {
      link.addEventListener('click', () => {
        navContainer.classList.remove('open');
      });
    });
  }

  // Set Year
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Live Fetch & Dynamic Hydration
  async function syncContent() {
    try {
      const [contentRes, productsRes] = await Promise.all([
        fetch('/api/public/content').then(r => r.json()),
        fetch('/api/public/products').then(r => r.json())
      ]);

      if (contentRes.success && contentRes.data) {
        siteContent = contentRes.data.content;
        renderDynamicContent(contentRes.data);
      }

      if (productsRes.success && productsRes.data) {
        siteProducts = productsRes.data;
        renderProducts(siteProducts);
      }
    } catch (err) {
      console.warn('Live content sync failed, using static fallback:', err.message);
    }
  }

  function renderDynamicContent({ content, settings }) {
    if (!content) return;

    // Header & Brand
    if (content.header) {
      const brandTitle = document.querySelector('.brand span');
      if (brandTitle && content.header.brandName) {
        brandTitle.innerHTML = `${content.header.brandName}<small>${content.header.brandTagline || ''}</small>`;
      }
      const brandMark = document.querySelector('.brand-mark');
      if (brandMark && content.header.brandEmoji) {
        brandMark.textContent = content.header.brandEmoji;
      }
    }

    // Hero Section
    if (content.hero) {
      const heroEyebrow = document.querySelector('.hero .eyebrow');
      if (heroEyebrow) heroEyebrow.textContent = content.hero.eyebrow;

      const heroH1 = document.querySelector('.hero h1');
      if (heroH1) {
        heroH1.innerHTML = `${content.hero.titleLine1 || 'RAJ PIPE'}<br><span>${content.hero.titleHighlight || 'PAPAD'}</span>`;
      }

      const heroSub = document.querySelector('.hero .hero-sub');
      if (heroSub && content.hero.subtitle) {
        heroSub.textContent = content.hero.subtitle;
      }

      const heroDesc = document.querySelector('.hero p:not(.notice)');
      if (heroDesc) heroDesc.textContent = content.hero.description;

      const heroNotice = document.querySelector('.hero .notice');
      if (heroNotice && content.hero.notice) {
        heroNotice.textContent = content.hero.notice;
      }

      const snackBowl = document.querySelector('.snack-bowl');
      if (snackBowl && content.hero.artEmoji) {
        snackBowl.textContent = content.hero.artEmoji;
      }

      const heroTag = document.querySelector('.hero-tag');
      if (heroTag && content.hero.badgeTag) {
        heroTag.innerHTML = content.hero.badgeTag.replace(/\n/g, '<br>');
      }

      const heroNote = document.querySelector('.hero-note');
      if (heroNote && content.hero.badgeNote) {
        heroNote.textContent = content.hero.badgeNote;
      }
    }

    // Trust points
    if (Array.isArray(content.trustPoints)) {
      const trustContainer = document.querySelector('.trust');
      if (trustContainer) {
        trustContainer.innerHTML = content.trustPoints
          .filter(tp => tp.visible !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map(tp => `<div><b>${tp.num}</b>${tp.text}</div>`)
          .join('');
      }
    }

    // Why Us Cards
    if (content.whyUs && Array.isArray(content.whyUs.cards)) {
      const whyGrid = document.querySelector('.why-grid');
      if (whyGrid) {
        whyGrid.innerHTML = content.whyUs.cards
          .filter(c => c.visible !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map(c => `
            <div class="why">
              <div class="emoji">${c.emoji || '📦'}</div>
              <b>${c.title}</b>
              <p>${c.text}</p>
            </div>
          `).join('');
      }
    }

    // Footer info
    if (content.footer) {
      const footerAboutEl = document.querySelector('.footer-about-text');
      if (footerAboutEl && content.footer.about) footerAboutEl.textContent = content.footer.about;
      const footerPhone = document.querySelector('.footer-phone');
      if (footerPhone && content.footer.phone) footerPhone.textContent = `WhatsApp / Phone: ${content.footer.phone}`;
      const footerAddress = document.querySelector('.footer-address');
      if (footerAddress && content.footer.address) footerAddress.textContent = content.footer.address;
      const footerEmail = document.querySelector('.footer-email');
      if (footerEmail && content.footer.email) {
        footerEmail.textContent = `Email: ${content.footer.email}`;
        footerEmail.href = `mailto:${content.footer.email}`;
      }
    } else if (settings) {
      const footerPhone = document.querySelector('.footer-phone');
      if (footerPhone && settings.phone) {
        footerPhone.textContent = `WhatsApp / Phone: ${settings.phone}`;
      }
      const footerAddress = document.querySelector('.footer-address');
      if (footerAddress && settings.address) {
        footerAddress.textContent = settings.address;
      }
    }
  }

  function renderProducts(products) {
    const productsContainer = document.querySelector('.products');
    if (!productsContainer || !products || products.length === 0) return;

    productsContainer.innerHTML = products.map(prod => `
      <article class="product">
        <div class="product-art" aria-hidden="true" style="${prod.artBg ? `background:${prod.artBg}` : ''}">
          ${prod.imageUrl ? `<img src="${prod.imageUrl}" alt="${prod.name}" loading="lazy">` : prod.artEmoji || '🥣'}
          ${prod.featured ? '<span class="product-badge">Wholesale Bestseller</span>' : ''}
        </div>
        <div class="product-body">
          <span class="product-category">${prod.category || 'Fryums'}</span>
          <h3>${prod.name}</h3>
          <p>${prod.shortDesc || prod.description || ''}</p>
          <div class="product-meta">
            <div><strong>Shapes:</strong> ${prod.shapes || 'Hollow / Assorted'}</div>
            <div><strong>Packs:</strong> ${prod.packSizes || 'Bulk Bags / Pouches'}</div>
            <div><strong>MOQ:</strong> ${prod.moq || '50 kg'}</div>
          </div>
          <a class="small-link product-enquiry" data-product="${prod.name}" href="#bulk">
            Enquire about this product →
          </a>
        </div>
      </article>
    `).join('');

    // Reattach product-enquiry click handlers
    attachProductEnquiryClicks();
  }

  function attachProductEnquiryClicks() {
    document.querySelectorAll('.product-enquiry').forEach(link => {
      link.addEventListener('click', (e) => {
        const productSelect = document.getElementById('product');
        if (productSelect && link.dataset.product) {
          productSelect.value = link.dataset.product;
        }
      });
    });
  }

  // Handle Enquiry Form Submission
  if (orderForm) {
    orderForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      const submitBtn = this.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Submit';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>⏳ Preparing WhatsApp Quote...</span>';
      }

      const formData = new FormData(this);
      const payload = {
        name: String(formData.get('name') || '').trim(),
        phone: String(formData.get('phone') || '').trim(),
        business: String(formData.get('business') || '').trim(),
        city: String(formData.get('city') || '').trim(),
        product: String(formData.get('product') || '').trim(),
        quantity: String(formData.get('quantity') || '').trim(),
        packaging: String(formData.get('packaging') || '').trim(),
        message: String(formData.get('message') || '').trim(),
        source: 'Website Bulk Form'
      };

      try {
        const response = await fetch('/api/public/enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const resData = await response.json();

        if (response.ok && resData.success) {
          showToast('Enquiry received! Opening WhatsApp...', 'success');

          // Open WhatsApp with the pre-filled message URL
          if (resData.whatsappUrl) {
            setTimeout(() => {
              window.open(resData.whatsappUrl, '_blank', 'noopener');
            }, 600);
          }

          orderForm.reset();
        } else {
          const errMsg = (resData.errors && resData.errors.join(', ')) || resData.message || 'Error sending enquiry.';
          showToast(errMsg, 'error');
        }
      } catch (err) {
        console.error('Submission error:', err);
        // Fallback to direct client-side WhatsApp link if offline
        const directMsg = [
          'Namaste RAJ PIPE PAPAD, wholesale quotation enquiry:',
          `Name: ${payload.name}`,
          `Mobile: ${payload.phone}`,
          `City: ${payload.city}`,
          `Product: ${payload.product}`,
          `Quantity: ${payload.quantity}`
        ].join('\n');
        window.open(`https://wa.me/917870982804?text=${encodeURIComponent(directMsg)}`, '_blank', 'noopener');
        showToast('Connecting via WhatsApp...', 'success');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
        }
      }
    });
  }

  // Initial execution
  attachProductEnquiryClicks();
  syncContent();

  // Listen for storage events (e.g. if CMS was updated in another tab)
  window.addEventListener('storage', (e) => {
    if (e.key === 'raj_cms_updated') {
      syncContent();
    }
  });

})();
