# RAJ PIPE PAPAD — Full-Stack Production Website & Centralized CMS

Production-ready, responsive full-stack website and dynamic Content Management System (CMS) for **RAJ PIPE PAPAD** — Fryums & Bhindi Papad wholesale manufacturer based in Barbigha, Bihar.

---

## 🌟 Key Features

### 1. Dynamic Public Website
- **Live CMS Synchronization:** Automatically pulls real-time content, products, and configurations from the backend database.
- **Brand Preservation:** Premium color palette (`#075b3c`, `#063c2d`, `#d7ec8b`, `#fffaf0`, `#f4bd38`), Georgia typography, crisp product cards, and authentic Barbigha, Bihar manufacturing details.
- **Interactive Bulk Wholesale Quotation Form:**
  - Full client-side & server-side validation.
  - Automatically stores the enquiry in the database.
  - Triggers in-app admin notifications.
  - Generates pre-filled WhatsApp quotation text directly linking to `+91 78709 82804`.
- **Full Responsive Design:** Seamless layout adaptation across small mobile (320px–375px), standard mobile (375px–480px), tablet (640px–1024px), laptop (1024px–1440px), and ultra-wide screens (1920px+). Zero horizontal overflow.

### 2. Centralized Admin CMS Portal (`/admin`)
- **Dashboard Overview:** Real-time KPI statistics (Total Products, New Enquiries, Media Files, System Uptime, Recent Orders table).
- **Page Content CMS:** Visual editor for:
  - Header & Navigation links
  - Hero Section (Headlines, Subtitle, Description, Art emojis, Tag badges)
  - 4 Trust Badges
  - Products Section copy
  - Bulk Orders section copy & checkmarks
  - Why Us value proposition cards
  - Distributor recruitment banner
  - One-click "Reset Section to Defaults" option.
- **Products Catalogue Management:**
  - Create, Read, Update, Delete products with custom images or art emojis.
  - Status management (Published vs. Draft).
  - Wholesale Bestseller feature flag.
  - Specifications: Category, Shapes, Colors, Pack Sizes, Minimum Order Quantity (MOQ), Wholesale pricing notes.
- **Customer & Distributor Enquiry Management:**
  - Detailed customer enquiry view.
  - Status workflow: `New` → `Contacted` → `In Progress` → `Completed` → `Archived`.
  - Internal administrator notes.
  - Direct "Open in WhatsApp" one-click customer contact button.
  - One-click CSV and JSON data export.
- **Media & File Library:**
  - Drag-and-drop file uploader (JPG, PNG, WEBP, GIF, SVG, MP4 up to 15MB).
  - Copy URL shortcut for instant use in products or content.
  - Delete confirmation.
- **Team & Permissions:**
  - Role-Based Access Control: `admin`, `editor`, `viewer`.
  - Account activation and suspension controls.
  - Password change capability.
- **SEO & Search Console:**
  - Dynamic Meta Titles, Descriptions, Keywords, and Canonical URLs.
  - OpenGraph & Twitter Cards.
  - Dynamic `/sitemap.xml` and `/robots.txt` generation.
  - Google Search Console verification support.
- **Notifications Center:**
  - In-app notification bell with real-time unread badge counter.
  - Filter read/unread, mark all as read.
- **Audit & Activity Logs:**
  - Complete history of administrative actions, modules, timestamps, details, and IP addresses.

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v18.0.0 or higher, tested on v22.14.0)
- npm (v9.0.0 or higher)

### Installation
```bash
# Clone the repository
git clone https://github.com/Ayask7856/raj_pipe_papad_website.git
cd raj_pipe_papad_website

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Run automated tests
npm test

# Start the server in development mode
npm run dev

# Start the server in production mode
npm start
```

---

## 🔑 Default Administrator Credentials

- **Admin CMS URL:** `http://localhost:5000/admin`
- **Email:** `admin@rajpipepapad.com`
- **Password:** `Admin@12345`

*(Note: Change this password immediately after first sign-in via the CMS Team Management section!)*

---

## 📡 API Endpoints

### Public Endpoints
- `GET /health` — Service health check & uptime
- `GET /sitemap.xml` — Dynamic SEO sitemap
- `GET /robots.txt` — Dynamic robots directives
- `GET /api/public/content` — Live published page content
- `GET /api/public/products` — Published products catalogue
- `GET /api/public/settings` — Business & contact details
- `GET /api/public/seo` — SEO metadata & JSON-LD schema
- `POST /api/public/enquiry` — Submit quotation or distributor request

### Protected CMS Endpoints (Requires `Bearer <JWT_TOKEN>`)
- `POST /api/auth/login` — Sign in & receive JWT
- `GET /api/auth/me` — Current authenticated user profile
- `POST /api/auth/change-password` — Update account password
- `GET /api/cms/stats` — Dashboard KPI metrics
- `GET /api/cms/content` — Full CMS content tree
- `PUT /api/cms/content/:section` — Update specific page section
- `POST /api/cms/reset/:section` — Reset section to default seed data
- `GET/POST/PUT/DELETE /api/products` — Product catalogue CRUD
- `GET/PATCH/DELETE /api/enquiries` — Enquiry review, status update, CSV export
- `GET/POST/DELETE /api/media` — Media upload and management
- `GET/POST/PUT/DELETE /api/users` — Team members & permissions
- `GET/PUT /api/settings` — Website settings & SEO
- `GET/PATCH/POST/DELETE /api/notifications` — Notification center
- `GET /api/audit` — System activity history

---

## 🛡️ Security Features
- **Helmet.js** for HTTP security headers
- **CORS** configured for cross-origin API protection
- **Express Rate Limiting** to prevent brute-force attacks on login and APIs
- **Input Sanitization & Server-side Validation** against XSS and injection
- **Bcrypt Password Hashing** (10 salt rounds)
- **Zero-Secret Exposure:** `.env` and sensitive files excluded in `.gitignore`

---

## 🧪 Testing
Run the automated test suite:
```bash
npm test
```
Verifies health, public APIs, input validation, authentication, authorization, CRUD operations, and CSV exports.

---

## 📄 License
ISC License © RAJ PIPE PAPAD.
