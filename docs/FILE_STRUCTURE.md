# FILE STRUCTURE — Complete Repository Map & Architectural Layout

**Project:** Bhuvan Maps Wellness Platform  
**Target Environment:** Cloudflare Pages (Jamstack Edge)  
**Last Verified:** November 7, 2026  

---

## 1. Directory Tree Overview

```
bhuvanmapswellness/
│
├── .github/
│   └── workflows/
│       └── secret-scan.yml             # Automated Gitleaks CI workflow for secrets scanning
│
├── .env.example                        # Documented environment variables template (Zero secrets)
├── .gitignore                          # Strict git exclusion rules (.env, scratch, *.pem, logs)
├── _headers                            # Cloudflare Pages edge security headers (HSTS, CSP, etc.)
├── AGENTS.md                           # Persistent instructions and invariants for AI agents
├── favicon.ico / favicon.png           # Sacred brand favicon icons
├── apple-touch-icon.png                # iOS home screen web-clip icon
├── index.html                          # Root homepage React 18 application (standalone edge)
├── package.json                        # Project metadata, NPM dependencies, and verification scripts
├── postcss.config.js                   # PostCSS plugin pipeline configuration
├── README.md                           # Main engineering overview, architecture, and runbooks
├── robots.txt                          # Production search engine crawler policy
├── schema.sql                          # Production master D1 database schema (CHECKs, indexes, FKs)
├── schema_v4.sql                       # Historical schema revision 4
├── schema_v5_security.sql              # Security-hardened schema revision 5 (reference)
├── seed_articles.sql                   # 20 rich yoga blog articles initial database seed
├── sitemap.xml                         # Production XML sitemap with 26 canonical URLs
├── tailwind.config.js                  # Tailwind design tokens, typography, and theme configuration
├── vite.config.js                      # Vite build and local development configuration
├── wrangler.toml                       # Cloudflare Pages, D1 database, and R2 bucket bindings
│
├── blogs/                              # Root blog directory (synced to public/blogs/)
│   └── index.html                      # Standalone React blog search and article reader
│
├── data/                               # Static JSON datasets
│   └── articles.json                   # 20 rich wellness articles dataset with complete bodies
│
├── docs/                               # Centralized 12-Document Architecture & Engineering Suite
│   ├── ARCHITECTURE.md                 # System topology, middleware pipelines, D1 ERD & threat model
│   ├── CHANGELOG.md                    # Chronological record of refactors, security & feature updates
│   ├── DEPENDENCIES.md                 # Full dependency manifest, CDN assets, and licenses
│   ├── DESIGN_SYSTEM.md                # Design tokens, typography, Cormorant Garamond & UI components
│   ├── DEVELOPMENT_PHASES.md           # Implementation timeline, delivered phases & future roadmap
│   ├── FILE_STRUCTURE.md               # This document: full repository layout and file directory
│   ├── PRD.md                          # Product Requirements Document, user journeys & metrics
│   ├── PROJECT_AUDIT.md                # 20-point security audit report & verification suite results
│   ├── PROJECT_MEMORY.md               # Persistent organizational memory, key decisions & rationale
│   ├── PROJECT_RULES.md                # Engineering laws, operational constraints & invariant rules
│   ├── SECRETS_CREDENTIALS_AND_GIT_SECURITY_AUDIT.md # Secrets audit & git hygiene report
│   └── SPEND_CAP_AND_COST_LIMITS.md    # Cloudflare tier limits, spend caps & cost anomaly alerting
│
├── functions/                          # Cloudflare Pages Serverless Edge Functions
│   └── api/
│       ├── _middleware.js              # Global security headers, strict CORS, and timing middleware
│       ├── _utils.js                   # Centralized security suite (JWT, magic bytes, XSS, rate limiting)
│       ├── blogs.js                    # Blog search, category filtering & article retrieval endpoint
│       ├── register.js                 # Student enrollment endpoint with strict input & file checks
│       ├── secure-video.js             # Signed video access controller with expiration tokens
│       ├── videos.js                   # Video lesson catalog endpoint
│       ├── admin/                      # Protected Superadmin Management API Endpoints
│       │   ├── _middleware.js          # Admin route JWT validation, RBAC checks & anti-caching
│       │   ├── [[catchall]].js         # Graceful fallback handler for admin routes
│       │   ├── analytics.js            # Platform operational metrics & student analytics
│       │   ├── automations.js          # Email and notification trigger rules
│       │   ├── blogs.js                # Blog CMS CRUD (create, edit, delete, publish articles)
│       │   ├── bookings.js             # Class and workshop booking records
│       │   ├── communication.js        # Direct student announcements and updates
│       │   ├── courses.js              # Course catalog management
│       │   ├── invoices.js             # Financial invoice generation and ledger
│       │   ├── login.js                # Superadmin auth with timing-safe comparison & secure cookies
│       │   ├── overview.js             # Admin dashboard summary counters & live metrics
│       │   ├── payments.js             # Payment proof verification & approval workflow
│       │   ├── settings.js             # Admin platform configuration & security settings
│       │   └── students.js             # Student database management (status, notes, exports)
│       ├── ai/
│       │   └── chat.js                 # AI Wellness Assistant (Gemini & Groq failover router)
│       └── payment/
│           ├── proof.js                # Secure payment proof upload and retrieval controller
│           └── verify.js               # Transaction UTR and payment status verification
│
├── images/                             # Global image assets (logo badges, teacher portraits, yoga poses)
│   ├── logo_badge.png                  # Sacred Brand Emblem (120x120 transparent PNG)
│   ├── bhuvan_meditation_pose.png      # Teacher hero portrait (arched cut-out)
│   ├── bhuvan_full_length.png          # High-resolution teacher portrait
│   ├── bhuvan_about.png                # Teacher bio photo
│   └── ...                             # Optimized WebP and PNG pose imagery
│
├── js/                                 # Shared JavaScript modules and utilities
│
├── public/                             # Cloudflare Pages Build Output Directory (`pages_build_output_dir`)
│   ├── _headers                        # Edge security headers (1:1 identical to root _headers)
│   ├── index.html                      # Edge homepage (1:1 identical to root index.html)
│   ├── robots.txt                      # Edge crawler rules (1:1 identical to root robots.txt)
│   ├── sitemap.xml                     # Edge XML sitemap (1:1 identical to root sitemap.xml)
│   ├── favicon.ico / favicon.png       # Edge favicon assets
│   ├── apple-touch-icon.png            # Edge iOS web-clip icon
│   ├── admin/                          # Superadmin Single-Page React Application
│   │   └── index.html                  # Full-featured Superadmin control dashboard
│   ├── blogs/                          # Blog Hub & Article Reader
│   │   └── index.html                  # Standalone React blog search and reader
│   ├── classes/                        # Classes & Pricing Catalog Page
│   │   └── index.html                  # Full class offerings, schedule overview, and pricing
│   ├── data/                           # Edge static datasets
│   │   └── articles.json               # 20 rich wellness articles dataset (synced)
│   ├── gallery/                        # Workshop & Event Media Gallery
│   │   └── index.html                  # Photo and video gallery of past retreats and workshops
│   ├── images/                         # Edge image assets (synced with root images/)
│   ├── js/                             # Edge JavaScript bundles
│   ├── privacy/                        # Privacy Policy Legal Page
│   │   └── index.html                  # Comprehensive privacy terms conforming to Indian DPDP Act
│   └── terms/                          # Terms of Service Legal Page
│       └── index.html                  # Enrollment terms, refund policies, and code of conduct
│
├── screenshots/                        # Visual QA & Verification Proof Screenshots
│   ├── playwright_live.png             # Live production visual audit capture
│   └── playwright_local_success.png    # Local headless browser smoke test capture
│
├── scripts/                            # Operational, Testing & Security Verification Suite
│   ├── test_security_hardening.js      # 110-assertion suite for CORS, Cookies, CSRF, JWT & Rate Limits
│   ├── test_security_audit.js          # 71-assertion suite for SQL injection, XSS, sanitization & uploads
│   ├── test_security_headers.py        # Python verification of HSTS, CSP, and security headers
│   ├── scan_secrets_audit.py           # AST and regex secrets scanner (zero secrets rule)
│   ├── verify_live.py                  # Live HTTP status, SSL, and asset reachability tester
│   ├── e2e_playwright_test.py          # Playwright end-to-end user journey test suite
│   ├── validate_seo_schema.py          # JSON-LD Schema.org structured data validator
│   └── ...                             # Blog data generator and asset processing utilities
│
└── scratch/                            # Local development scratchpads (untracked in .gitignore)
```

---

## 2. Synchronization Rules Between Root & `public/`

Because Cloudflare Pages serves files from `public/` (`pages_build_output_dir = "public"` in `wrangler.toml`), the following files **must maintain 100% byte-identical synchronization** at all times:

| Root Source | Target in `public/` | Synchronization Check |
| :--- | :--- | :--- |
| `index.html` | `public/index.html` | SHA-256 hash match |
| `_headers` | `public/_headers` | SHA-256 hash match |
| `robots.txt` | `public/robots.txt` | SHA-256 hash match |
| `sitemap.xml` | `public/sitemap.xml` | SHA-256 hash match |
| `data/articles.json` | `public/data/articles.json` | Content & length match (20 articles) |
| `blogs/index.html` | `public/blogs/index.html` | SHA-256 hash match |

---

## 3. Storage & Database Layout

### 3.1 Cloudflare D1 Relational Schema (`schema.sql`)
- `students`: Central registration records with age/weight bounds, gender enum, and foreign key relations.
- `payments`: UTR tracking, payment proof R2 storage keys, verification status enum.
- `invoices`: Automated financial record keeping with unique invoice numbering.
- `courses` & `classes`: Yoga class schedule, timing, and instructor assignment.
- `blogs`: Article content, meta titles, tags, slugs, reading time, and publication status.
- `admin_users`: Superadmin and staff credential store with hashed passwords and role enums.
- `audit_logs`: Immutable activity audit trail capturing actor, action, IP, and timestamp.

### 3.2 Cloudflare R2 Object Storage (`PAYMENT_BUCKET`)
- `payments/`: Binary verified image proofs (JPEG, PNG, WebP) named with secure UUIDs.
- `workshops/`: Workshop media, retreat brochures, and downloadable wellness guides.

---

## 4. Protected vs Public Route Architecture

- **Public Static Routes**: `/`, `/classes/`, `/gallery/`, `/blogs/`, `/privacy/`, `/terms/`.
- **Public API Routes**: `/api/classes`, `/api/blogs`, `/api/ai/chat`, `/api/register`.
- **Protected Admin Routes**: `/admin/` (UI), `/api/admin/*` (All sub-endpoints enforce JWT middleware).
- **Deleted Routes**: `/schedule/` (Permanently deleted; redirected to `/classes/`).

