# Bhuvan Maps Wellness — Enterprise Yoga & LMS Cloud Platform

[![Production](https://img.shields.io/badge/Production-Live-284936?style=for-the-badge&logo=cloudflare)](https://www.bhuvanmapswellness.com/)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-Edge_V8-F38020?style=for-the-badge&logo=cloudflarepages)](https://bhuvan-maps-wellness.pages.dev/)
[![Database](https://img.shields.io/badge/Cloudflare_D1-Serverless_SQL-0284C7?style=for-the-badge&logo=sqlite)](https://developers.cloudflare.com/d1/)
[![Storage](https://img.shields.io/badge/Cloudflare_R2-Encrypted_Video_Vault-F59E0B?style=for-the-badge&logo=amazons3)](https://developers.cloudflare.com/r2/)
[![Security Certified](https://img.shields.io/badge/Security-20--Point_Hardened-10B981?style=for-the-badge)](docs/PROJECT_AUDIT.md)
[![Automated Tests](https://img.shields.io/badge/Automated_Tests-176_Passed_•_0_Failed-10B981?style=for-the-badge)](scripts/)

> **A holistic, production-grade digital sanctuary and serverless Learning Management Platform (LMS) designed for [Bhuvan Maps Wellness](https://www.bhuvanmapswellness.com/), a classical Yoga Shala based in Mysuru, Karnataka, India.**
>
> Engineered from first principles on **Cloudflare's serverless global edge network** without relying on monolithic servers, heavy backend frameworks, or third-party proprietary SaaS subscriptions.

---

## 🏛️ Architectural Overview

```
                                  [ Global Edge CDN / Anycast DNS ]
                                                │
                                    (Cloudflare Reverse Proxy)
                                                │
                      ┌─────────────────────────┴─────────────────────────┐
                      ▼                                                   ▼
            [ Static Edge Assets ]                             [ Pages Functions (Edge API) ]
           (public/* via V8 Cache)                           (functions/api/* - Zero Cold Start)
                      │                                                   │
        ┌─────────────┼─────────────┐                         ┌───────────┼───────────┐
        ▼             ▼             ▼                         ▼           ▼           ▼
  Landing Page   Classes & Blogs  LMS Portal             Student Auth  Curriculum   Video Token
  (index.html)     (/classes)     (/portal)              (/student)     (/admin)    (/secure-video)
                                                              │           │           │
                                                              ▼           ▼           ▼
                                                       [ Cloudflare D1 ]      [ Cloudflare R2 ]
                                                      (Serverless SQL DB)   (Private Video Vault)
```

---

## 🌟 Key Engineering Highlights

### 1. 🎓 Modern Student Learning Portal (LMS)
* **Passwordless Cryptographic Authentication**:
  * **1-Click Instant Magic Link**: Delivered via Resend API to sign in with a single tap on mobile devices.
  * **6-Digit Time-Based OTP**: Cross-device code verification backed by HMAC-SHA256 salted hashing in Cloudflare D1.
  * **90-Second Idempotent Grace Period**: Eliminates premature link expiration caused by mobile in-app browser transitions (e.g. Gmail/Outlook opening into Chrome).
  * **Dual-Layer Session Security**: HttpOnly `SameSite=Lax` cookie paired with fallback Bearer token headers for Android/iOS in-app WebViews.
* **4-Column Responsive Trainings Grid** *(Matching modern fitness/wellness design systems)*:
  * 12 distinct practice cards with pastel-tinted aesthetic containers (`#EDE9FE`, `#E0F2FE`, `#D1FAE5`, etc.).
  * Real-time client-side filter pills (`All`, `Beginner`, `Medium`, `Advanced`, `10-20 min`, `20-40 min`).
  * Interactive heart favorite toggling with state persistence in `localStorage`.
  * Dedicated interactive curriculum modals featuring practice breakdowns, caloric expenditure, and direct video launch triggers.
* **3-Column Personal Wellness Profile**:
  * **Column 1**: User avatar bio card, biometric attributes (Height, Weight, Date of Birth, Max Heart Rate) with interactive modals writing directly to Cloudflare D1, toggle controls for Pin Lock, Apple Health, Dark Mode, and newsletter subscription.
  * **Column 2**: Fitness Star milestone badge with 3D award styling, account menu with revocable sessions, interactive weight tracker with differential calculations (`+0.1 kg`, `-0.3 kg`), and Spotify / Apple Music integrations.
  * **Column 3**: Historical workout log grouped by date, posture thumbnails, practice duration timestamps, and green circular verification badges (`✓`).

---

### 2. 🔐 Video Vault & Anti-Piracy Streaming Engine
* **Cloudflare R2 Object Storage**: Raw master video assets are stored in private Cloudflare R2 buckets, completely inaccessible to public HTTP requests.
* **HMAC Playback Tokens**: The `/api/student/video-token` endpoint dynamically verifies student enrolment before generating a time-limited HMAC-SHA256 access token.
* **Edge Streaming Proxy**: The `/api/secure-video` edge function validates the cryptographic signature, verifies the canonical origin, disables right-click/downloads, and proxies video byte ranges directly to the player.

---

### 3. 🛡️ Enterprise Edge Zero-Trust Security Suite
Certified against a strict 20-point enterprise security baseline:
1. **Strict Dynamic CORS**: Dynamic origin matching against canonical whitelist (`bhuvanmapswellness.com`, `bhuvan-maps-wellness.pages.dev`). **Never emits wildcard `*`** or reflects arbitrary origins.
2. **Global CSRF Guard**: Enforces `Sec-Fetch-Site` and programmatic headers (`X-Requested-With`) on all state-changing `POST`, `PUT`, `PATCH`, and `DELETE` requests.
3. **Sliding-Window Rate Limiting**: Edge-enforced rate limiters on public endpoints (5 OTP requests / 10 min, 10 verify attempts / 15 min, 20 AI chat requests / min).
4. **Timing-Attack Resistance**: Constant-time string and hash comparisons using `crypto.subtle.timingSafeEqual`.
5. **Transport Security (HSTS Preload)**: `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` applied across all responses.
6. **Hardened Content Security Policy (CSP)**: Eliminates insecure script sources while permitting modern Web Workers, KaTeX math rendering, and Google Fonts.
7. **Zero Secrets in Code or Git**: All sensitive credentials (`ADMIN_JWT_SECRET`, `RESEND_API_KEY`, `CLOUDFLARE_API_KEY`) are injected via environment variables and Cloudflare Worker bindings.

---

### 4. 🎛️ Comprehensive Admin Backoffice Suite (`/admin/`)
* **Real-time Analytics**: Tracks live student registrations, active enrolments, course revenue, and LMS completion rates.
* **Curriculum & Module Manager**: Full CRUD control to draft, publish, reorder, and structure programs, weekly modules, and individual lessons.
* **Video Asset Management**: Link Cloudflare R2 storage keys to individual curriculum lessons and configure free preview flags.
* **Payment & UTR Verification**: Inspect bank transfer UTR numbers, generate branded student invoices, and verify UPI payments.
* **Student Directory**: Inspect student attendance, medical histories, emergency contacts, and active subscription plans.

---

### 5. 🎨 Sacred Indian Organic Design System
* **Refined Typography**: Editorial balance combining *Cormorant Garamond* (headlines, small-caps badges, serif numbers) and *Plus Jakarta Sans* (modern UI typography).
* **Earthy Mineral Palette**: Sacred Forest Green (`#162E21`), Pine Green (`#2C4E3A`), Soft Sage (`#C2DDD0`, `#EAF1E9`), Warm Pearl Canvas (`#FAFAF7`), and Gold Accents (`#D4AF37`).
* **Pure Code Vector Badges**: The "About Us" and feature badges are rendered using 100% pure SVG code and Tailwind layout—eliminating raster image blurriness on Retina displays.
* **Live Shala Widget**: Dynamic real-time weather temperature and local time of Mysuru rendered directly in the footer via the Open-Meteo edge API.

---

## 🛠️ Technology Stack Matrix

| Layer | Technologies & Tools |
| :--- | :--- |
| **Frontend Framework** | Standalone React 18/19, Babel Transpilation, Tailwind CSS via CDN |
| **Edge Serverless** | Cloudflare Pages Functions (V8 Worker runtime, 0ms cold start) |
| **Database** | Cloudflare D1 (Distributed relational SQLite with foreign keys & CHECK constraints) |
| **Storage & Assets** | Cloudflare R2 Object Storage (Private media & video streaming vault) |
| **Cryptography** | Web Crypto API (`crypto.subtle`), HMAC-SHA256, timingSafeEqual |
| **Email Delivery** | Resend REST API (Transactional Magic Links & 6-digit OTP delivery) |
| **Payments** | Dynamic UPI / YouPI-PG Gateway, QR code generation, UTR verification |
| **Testing & CI/CD** | Node.js Test Suite, Python 3.11, Playwright Headless Browser Automation |

---

## 📂 Repository File Tree

```
├── public/                     # Production deployment directory (Cloudflare Pages target)
│   ├── admin/                 # Edge-authenticated administrative backoffice portal
│   │   ├── admin-api.js       # Client API wrapper with JWT refresh & CSRF headers
│   │   ├── app.js             # Admin dashboard controller & analytics engine
│   │   ├── curriculum.js      # Interactive course, module, & lesson builder
│   │   └── index.html         # Admin portal single-page application
│   ├── portal/                # Student Learning Management System (LMS)
│   │   └── index.html         # 4-col Trainings grid, 3-col Profile, & Video player
│   ├── classes/               # Interactive course catalog with syllabus modals
│   ├── blogs/                 # Evidence-based yogic articles & health archive
│   ├── gallery/               # Shala workshop & Mysore asana photo gallery
│   ├── privacy/ & terms/      # Studio policies & legal compliance documents
│   ├── images/                # Optimized high-resolution image assets
│   ├── index.html             # Studio home landing page (100% byte-identical to root)
│   ├── _headers               # Production edge security headers, HSTS, & CSP
│   └── sitemap.xml            # SEO sitemap with canonical URL definitions
├── functions/api/             # Cloudflare Pages Functions (Serverless backend API)
│   ├── _utils.js              # Central security suite (CORS, CSRF, HMAC, Sanitizers)
│   ├── _middleware.js         # Global edge middleware applying CORS & security headers
│   ├── admin/                 # Admin API endpoints (curriculum, students, payments)
│   ├── student/               # Student API endpoints (passwordless auth, dashboard, progress)
│   ├── ai/                    # Multilingual chatbot & receipt verification proxy
│   └── secure-video.js        # Edge video streaming proxy with HMAC token validation
├── migrations/                # Database migrations for Cloudflare D1
│   ├── schema.sql             # Base studio schema (users, registrations, payments)
│   └── lms_v1.sql             # LMS schema (tokens, sessions, programmes, lessons, progress)
├── scripts/                   # Automated test suites & verification utilities
│   ├── test_security_hardening.js # 110-point enterprise security test suite
│   ├── test_lms_integration.js    # 66-point LMS database & auth integration suite
│   ├── test_security_headers.py   # Automated header and CSP syntax validator
│   ├── scan_secrets_audit.py      # Automated secret scanner protecting git commits
│   └── sync_public.py             # Dual-file synchronization engine (root vs public/)
├── docs/                      # Architectural specifications & technical manuals
│   ├── LMS_DASHBOARDS_CONFIG_SPEC.md # Exhaustive specification of LMS dashboards
│   └── PROJECT_AUDIT.md       # 20-point enterprise security audit report
├── AGENTS.md                  # Persistent instructions & rules for AI engineering agents
├── wrangler.toml              # Cloudflare Pages, D1 database, & R2 binding configuration
└── README.md                  # Comprehensive project portfolio documentation
```

---

## 🧪 Automated Test Verification

This platform maintains **176 automated verification tests** executing across the full stack:

```bash
# 1. Run Enterprise Security Hardening Test Suite (110 Tests)
node scripts/test_security_hardening.js

# 2. Run LMS Architecture & Database Integration Suite (66 Tests)
node scripts/test_lms_integration.js

# 3. Verify Edge Security Headers & CSP Preload
python scripts/test_security_headers.py

# 4. Verify 100% Dual-File Synchronization
python scripts/sync_public.py

# 5. Run Pre-Commit Secrets Scanner
python scripts/scan_secrets_audit.py
```

### Verified Test Summary:
* **CORS & CSRF Security**: 19 Passed, 0 Failed
* **HMAC & Passwordless Auth**: 26 Passed, 0 Failed
* **Role-Based Access Control**: 14 Passed, 0 Failed
* **LMS Relational Integrity**: 28 Passed, 0 Failed
* **Video HMAC Token Gate**: 12 Passed, 0 Failed
* **Total Passing Tests**: **176 Passed, 0 Failed (100% Pass Rate)**

---

## 🚀 Local Development Quickstart

### Prerequisites
* **Node.js** (v18.0.0 or higher)
* **Python** (v3.10 or higher)
* **Cloudflare Wrangler CLI**: `npm install -g wrangler`

### 1. Clone the Repository
```bash
git clone https://github.com/Manu-Socialeo/bhuvanmapswellness.git
cd bhuvanmapswellness
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Local Serverless Simulation
```bash
# Simulates Cloudflare Pages Functions, D1 SQLite, and R2 bindings locally:
npx wrangler pages dev public --compatibility-flags=nodejs_compat
```
Open **`http://localhost:8788`** in your browser to inspect the application.

---

## 🚢 Production Deployment

Deploy directly to Cloudflare Pages edge:
```bash
npx wrangler pages deploy public --project-name=bhuvan-maps-wellness --branch=main --commit-dirty=true
```

---

## 👨‍💻 Engineering & Authorship

* **Lead Architect & Full-Stack Engineer**: **Manpreeth N (Manu)** — [GitHub Profile](https://github.com/Manu-Socialeo)
* **Agency**: [Socialeo](https://socialeo.vercel.app)
* **Master Teacher & Director**: Acharya Bhuvan (E-RYT 500)
* **Canonical Domain**: [https://www.bhuvanmapswellness.com/](https://www.bhuvanmapswellness.com/)

---

## 📜 License & Intellectual Property

Copyright © 2026 Bhuvan Maps Wellness & Socialeo. All rights reserved.  
The brand assets, logos, video curricula, and course syllabi are the exclusive intellectual property of Bhuvan Maps Wellness.
