const bcrypt = require('bcryptjs');

function getSeedData() {
  const adminPasswordHash = bcrypt.hashSync('Admin@12345', 10);

  return {
    settings: {
      siteName: 'RAJ PIPE PAPAD',
      tagline: 'FRYUMS • BHINDI PAPAD • WHOLESALE',
      phone: '+91 78709 82804',
      whatsapp: '917870982804',
      email: 'contact@rajpipepapad.com',
      address: 'Barbigha, Sheikhpura District, Bihar, India',
      googleMapsUrl: 'https://maps.google.com/?q=Barbigha+Bihar',
      businessHours: 'Mon - Sat: 9:00 AM - 7:00 PM',
      socialLinks: {
        facebook: 'https://facebook.com',
        instagram: 'https://instagram.com',
        youtube: 'https://youtube.com',
        whatsapp: 'https://wa.me/917870982804'
      },
      brandEmoji: '🌿',
      footerAbout: 'Wholesale and bulk enquiries for fryums and bhindi papad. Manufactured with quality ingredients in Barbigha, Bihar. Bulk orders shipped across India.',
      copyrightText: '© ' + new Date().getFullYear() + ' RAJ PIPE PAPAD. All rights reserved.',
      disclaimer: 'Wholesale rates and availability subject to confirmation.',
      maintenanceMode: false,
      currency: 'INR'
    },
    seo: {
      metaTitle: 'RAJ PIPE PAPAD | Fryums & Bhindi Papad Wholesale Manufacturer',
      metaDescription: 'RAJ PIPE PAPAD — Bhindi papad and colourful fryums manufacturer and wholesale supplier in Barbigha, Bihar. Contact us for bulk orders and distributorship.',
      keywords: 'raj pipe papad, bhindi papad, fryums wholesale, fryums manufacturer bihar, barbigha papad, snack bulk supplier',
      canonicalUrl: 'https://rajpipepapad.com',
      ogTitle: 'RAJ PIPE PAPAD - Wholesale Fryums & Bhindi Papad',
      ogDescription: 'Crispy, premium quality fryums and bhindi papad direct from the factory in Barbigha, Bihar.',
      ogImage: '/images/og-banner.png',
      googleSiteVerification: '',
      robotsTxt: 'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: https://rajpipepapad.com/sitemap.xml'
    },
    content: {
      header: {
        brandName: 'RAJ PIPE PAPAD',
        brandTagline: 'FRYUMS • BHINDI PAPAD • WHOLESALE',
        brandEmoji: '🌿',
        ctaText: 'WhatsApp Us ↗',
        ctaLink: 'https://wa.me/917870982804?text=Namaste%20RAJ%20PIPE%20PAPAD%2C%20mujhe%20wholesale%20details%20chahiye',
        navLinks: [
          { id: 'nav-1', label: 'Home', url: '#home', visible: true, order: 1 },
          { id: 'nav-2', label: 'Products', url: '#products', visible: true, order: 2 },
          { id: 'nav-3', label: 'Bulk Orders', url: '#bulk', visible: true, order: 3 },
          { id: 'nav-4', label: 'Distributors', url: '#distributors', visible: true, order: 4 },
          { id: 'nav-5', label: 'About Us', url: '#about', visible: true, order: 5 },
          { id: 'nav-6', label: 'Contact', url: '#contact', visible: true, order: 6 }
        ]
      },
      hero: {
        eyebrow: 'Fryums & Bhindi Papad • Wholesale Supply',
        titleLine1: 'RAJ PIPE',
        titleHighlight: 'PAPAD',
        subtitle: 'Crunchy Shapes. Business Opportunities.',
        description: 'Colourful pipe bhindi papad and fryums for wholesalers, distributors, retailers and snack businesses. Loose bulk supply and branded retail packaging enquiries welcome.',
        notice: 'Based in Barbigha, Bihar • Enquiries from across India',
        badgeTag: 'BHINDI PAPAD\n& FRYUMS',
        badgeNote: 'Bulk Orders • Distributor Enquiries',
        artEmoji: '🥣',
        primaryCta: { text: 'Explore Products ↓', url: '#products', visible: true },
        secondaryCta: { text: 'Request Wholesale Rate', url: '#bulk', visible: true }
      },
      trustPoints: [
        { id: 'tp-1', num: '01', text: 'Wholesale Enquiries', visible: true, order: 1 },
        { id: 'tp-2', num: '02', text: 'Bulk Packaging', visible: true, order: 2 },
        { id: 'tp-3', num: '03', text: 'Retail Pack Enquiries', visible: true, order: 3 },
        { id: 'tp-4', num: '04', text: 'Pan-India Interest', visible: true, order: 4 }
      ],
      productsSection: {
        eyebrow: 'Product Catalogue',
        title: 'Our Fryums Range',
        description: 'Ask us about available shapes, colours, packaging and bulk rates.',
        ctaText: 'Ask for Price ↗',
        notice: 'Product images, available shapes, prices and specifications can be updated directly via the CMS.'
      },
      bulkSection: {
        eyebrow: 'Wholesale & Bulk Orders',
        title: "Buying in bulk?\nLet's talk business.",
        description: "Tell us which product you need, your quantity and delivery city. We'll open a pre-filled WhatsApp message so you can send your enquiry directly to RAJ PIPE PAPAD.",
        ctaText: 'Chat on WhatsApp ↗',
        ticks: [
          'Loose bulk and retail pack enquiries',
          'Wholesale pricing on request',
          'Distributor and retailer enquiries',
          'Factory based in Barbigha, Bihar'
        ]
      },
      whyUs: {
        eyebrow: 'Why Contact Us',
        title: 'Built for Wholesale Buyers',
        description: 'Simple product enquiries for businesses looking for fryums and bhindi papad supply.',
        cards: [
          {
            id: 'w-1',
            emoji: '📦',
            title: 'Flexible Packaging Enquiries',
            text: 'Ask about loose bulk supply or retail packet options for your business.',
            visible: true,
            order: 1
          },
          {
            id: 'w-2',
            emoji: '🤝',
            title: 'Distributor Opportunities',
            text: 'Tell us your area and expected requirement to discuss potential distribution.',
            visible: true,
            order: 2
          },
          {
            id: 'w-3',
            emoji: '📍',
            title: 'Barbigha, Bihar',
            text: 'Contact the factory directly to confirm availability, pricing, transport and dispatch timelines.',
            visible: true,
            order: 3
          }
        ]
      },
      distributor: {
        eyebrow: 'Grow With Us',
        title: 'Interested in becoming a distributor?',
        description: 'Share your business details, target district and expected monthly demand. Contact us to discuss availability and terms.',
        ctaText: 'Enquire for Distributorship ↗'
      }
    },
    products: [
      {
        id: 'prod-1',
        name: 'Pipe / Bhindi Papad',
        slug: 'pipe-bhindi-papad',
        category: 'Hollow Fryums',
        artEmoji: '🟡🟥🟡',
        imageUrl: '',
        artBg: 'linear-gradient(135deg,#fff1bc,#f5d56a)',
        shortDesc: 'Classic hollow pipe-style fryums. Ask about loose bulk supply and pack options.',
        description: 'High-expansion, crispy pipe papad (bhindi shape) made from quality cereal flours. Perfect for frying, snacking, and retail packing with uniform size and consistent puff.',
        shapes: 'Hollow Pipe / Bhindi',
        colors: 'Yellow, Red, Striped',
        packSizes: '10 kg, 20 kg bulk bags, custom retail pouches',
        moq: '50 kg',
        priceRate: 'Wholesale rate on enquiry',
        status: 'published',
        featured: true,
        order: 1,
        createdAt: new Date().toISOString()
      },
      {
        id: 'prod-2',
        name: 'Assorted Shape Fryums',
        slug: 'assorted-shape-fryums',
        category: 'Shapes & Wheels',
        artEmoji: '🌼🟠🌼',
        imageUrl: '',
        artBg: 'linear-gradient(135deg,#ffe3b6,#ff9b65)',
        shortDesc: 'Colourful shapes for snack shops, retailers and distributors.',
        description: 'Delightful assortment of wheels, rings, flowers, and stars. Eye-catching vibrant colours that attract kids and families. Great crunch and fast frying time.',
        shapes: 'Wheels, Flowers, Stars, Rings',
        colors: 'Orange, Green, Yellow, Pink',
        packSizes: '10 kg & 25 kg bags, 500g pouches',
        moq: '50 kg',
        priceRate: 'Wholesale rate on enquiry',
        status: 'published',
        featured: true,
        order: 2,
        createdAt: new Date().toISOString()
      },
      {
        id: 'prod-3',
        name: 'Mixed Fryums',
        slug: 'mixed-fryums',
        category: 'Mixed Blend',
        artEmoji: '🟢⭐🟡',
        imageUrl: '',
        artBg: 'linear-gradient(135deg,#d9eab5,#94c97a)',
        shortDesc: 'Mixed shapes and colours. Confirm available stock, minimum quantity and packaging with us.',
        description: 'A pre-mixed rainbow blend combining classic pipe papad, twists, and decorative shapes. Ideal for retail stores offering variety mixes and fair/mela stalls.',
        shapes: 'Mixed Shapes',
        colors: 'Multicolour Rainbow',
        packSizes: 'Bulk sacks & custom packs',
        moq: '100 kg',
        priceRate: 'Wholesale rate on enquiry',
        status: 'published',
        featured: true,
        order: 3,
        createdAt: new Date().toISOString()
      }
    ],
    users: [
      {
        id: 'usr-1',
        fullName: 'Admin User',
        email: 'admin@rajpipepapad.com',
        role: 'admin',
        passwordHash: adminPasswordHash,
        status: 'active',
        avatar: '',
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString()
      }
    ],
    enquiries: [
      {
        id: 'enq-101',
        name: 'Rajesh Sharma',
        phone: '+91 98350 12345',
        business: 'Sharma Kirana & Wholesale Store',
        city: 'Patna, Bihar',
        product: 'Pipe / Bhindi Papad',
        quantity: '101–500 kg',
        packaging: 'Loose bulk packaging',
        message: 'Need 300kg weekly loose packaging for local snack distribution.',
        status: 'Contacted',
        source: 'Website Bulk Form',
        adminNotes: 'Spoke with client. Samples sent via Patna courier.',
        createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 'enq-102',
        name: 'Amit Kumar Verma',
        phone: '+91 94312 67890',
        business: 'Verma Trading Co.',
        city: 'Gaya, Bihar',
        product: 'Assorted Shape Fryums',
        quantity: '501–1,000 kg',
        packaging: 'Branded retail packets',
        message: 'Looking for exclusive distributorship in Gaya and Jehanabad district.',
        status: 'New',
        source: 'Distributor Enquiry',
        adminNotes: '',
        createdAt: new Date().toISOString()
      }
    ],
    media: [
      {
        id: 'med-1',
        fileName: 'sample-pipe-fryums.jpg',
        originalName: 'pipe-fryums-sample.jpg',
        url: '/images/sample-pipe.svg',
        mimeType: 'image/svg+xml',
        size: 14200,
        createdAt: new Date().toISOString()
      }
    ],
    notifications: [
      {
        id: 'notif-1',
        title: 'New Distributor Enquiry',
        message: 'Amit Kumar Verma from Gaya submitted a distributor request for Assorted Shape Fryums.',
        read: false,
        type: 'enquiry',
        link: '/admin#enquiries',
        createdAt: new Date().toISOString()
      },
      {
        id: 'notif-2',
        title: 'System Initialized',
        message: 'RAJ PIPE PAPAD full-stack CMS and production database initialized successfully.',
        read: true,
        type: 'system',
        link: '/admin',
        createdAt: new Date().toISOString()
      }
    ],
    auditLogs: [
      {
        id: 'aud-1',
        action: 'SYSTEM_INIT',
        module: 'System',
        user: 'admin@rajpipepapad.com',
        details: 'Initial database seed completed with default brand content.',
        ip: '127.0.0.1',
        createdAt: new Date().toISOString()
      }
    ]
  };
}

module.exports = { getSeedData };
