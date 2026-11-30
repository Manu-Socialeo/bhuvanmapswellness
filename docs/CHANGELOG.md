# CHANGELOG — Bhuvan Maps Wellness Engineering Log

All notable changes to the **Bhuvan Maps Wellness Platform** are documented in this file in reverse chronological order.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased] — 2026-11-07

### Added
- **Streamlined Architecture 3-Phase Plan (Completed)**:
  - **Phase 1 — Automated Dual-File Synchronization & Dev Tooling**:
    - Built `scripts/sync_public.py` enforcing automated SHA-256 byte-for-byte synchronization between root files (`index.html`, `_headers`, `sitemap.xml`, `robots.txt`, `js/**`) and `public/`.
    - Integrated standard npm scripts: `npm run dev`, `npm run build`, `npm run sync`, `npm run verify:all`.
    - Added 1-year immutable caching (`max-age=31536000, immutable`) for `/images/*` in `_headers` and `public/_headers`.
  - **Phase 2 — Browser Component Modularization**:
    - Extracted single-source browser-native modules in `js/components/` and `public/js/components/`:
      - `Navigation.js`: Unified navigation header with mobile toggle, desktop links, and pristine brand emblem.
      - `Footer.js`: Unified footer with brand wordmark, quick links, Mysore weather widget, and copyright notice.
      - `FeatureBadges.js`: Pure React / SVG vector code badges (*Experienced Instructors*, *Inclusive Community*, *Holistic Approach*).
    - Synchronized matching React source components in `src/components/` (`Navbar.jsx`, `Footer.jsx`, `FeatureBadges.jsx`).
  - **Phase 3 — Production Build & JSX Pre-Compilation Engine**:
    - Implemented Node.js VM pre-compiler (`scripts/build.cjs` / `npm run build`).
    - Pre-compiles JSX across `index.html` -> `/js/app.bundle.js` (135.4 KB), `classes/index.html` -> `/js/classes.bundle.js` (90.4 KB), and `blogs/index.html` -> `/js/blogs.bundle.js` (70.7 KB).
    - Completely eliminates the 2.5 MB `@babel/standalone` runtime download and in-browser transpilation latency.
    - Verified 100% rendering success across all pages via Playwright with 0 console errors and 181/181 security tests passing.
- **Centralized 12-Document Architecture Suite** in `docs/`:
  - `docs/PROJECT_MEMORY.md`: System milestones, rationale, and operational state.
  - `docs/PRD.md`: Full Product Requirements Document with personas and metrics.
  - `docs/ARCHITECTURE.md`: Edge routing, middleware pipelines, D1 ERD & threat matrix.
  - `docs/PROJECT_RULES.md`: Non-negotiable engineering laws and coding constraints.
  - `docs/DEVELOPMENT_PHASES.md`: Chronological implementation history and future roadmap.
  - `docs/DESIGN_SYSTEM.md`: Complete design tokens, typography, and UI component standards.
  - `docs/DEPENDENCIES.md`: Package manifest, CDN catalog, and security hygiene audit.
  - `docs/FILE_STRUCTURE.md`: Comprehensive annotated repository layout.
  - `docs/CHANGELOG.md`: Chronological engineering record.
  - `docs/PROJECT_AUDIT.md`: 20-point security checklist and performance audit report.
  - `docs/SECRETS_CREDENTIALS_AND_GIT_SECURITY_AUDIT.md`: Dedicated secrets and git hygiene audit.
  - `docs/SPEND_CAP_AND_COST_LIMITS.md`: Cloudflare spend caps, free-tier guardrails & anomaly alerts.
- **Root Developer Guidance**:
  - `README.md`: Central engineering guide with badges, runbooks, and edge topology.
  - `AGENTS.md`: Persistent instructions and strict operational invariants for AI pair programmers.
  - `.github/workflows/secret-scan.yml`: Automated CI secret scanning using Gitleaks.
  - `.env.example`: Secure environment configuration template with zero exposed credentials.
- **20-Point Enterprise Security Hardening**:
  - *Item 1 & 2 (API Keys & Env Vars)*: Injected all secrets via Cloudflare Pages runtime variables.
  - *Item 3 (Keys in Git)*: Automated AST secret scanning (`scripts/scan_secrets_audit.py`); zero secrets in git.
  - *Item 4 & 5 (Admin Route Protection & Auth)*: Timing-safe HMAC-SHA256 JWT middleware in `functions/api/admin/_middleware.js`; Web Crypto constant-time comparisons.
  - *Item 6 (Role-Based Access Control)*: Superadmin, admin, and staff permission hierarchy preventing privilege escalation.
  - *Item 7 & 8 (Input Sanitization & XSS Prevention)*: Strict payload schema validation with regex boundaries; HTML escaping for stored and rendered user strings.
  - *Item 9 (SQL Injection Protection)*: 100% prepared statements with D1 `.bind(...)`; dynamic UPDATE column whitelisting.
  - *Item 10 (Database Rules)*: Schema v5 enforcing SQLite `CHECK` constraints (age 10–120, weight 20–300 kg, gender/currency enums), foreign keys, and compound indexes.
  - *Item 11 (Rate Limiting)*: Sliding-window rate limiters protecting `/api/admin/login` (5/min), `/api/register` (10/min), and `/api/ai/chat` (20/min).
  - *Item 12 (Spend Caps)*: Guardrails and notification policies documented in `SPEND_CAP_AND_COST_LIMITS.md`.
  - *Item 13 (Secure File Uploads)*: Binary magic-byte sniffing (JPEG, PNG, WebP), path traversal neutralization, and size caps for payment receipts.
  - *Item 14 (CSRF Protection)*: `Sec-Fetch-Site` validation and origin/referer verification on state-changing API endpoints.
  - *Item 15 (CORS Tightening)*: Strict origin whitelist without wildcard fallbacks (`bhuvanmapswellness.com`, `bhuvan-maps-wellness.pages.dev`, localhost).
  - *Item 16 (HTTPS Enforcement)*: HSTS header with `max-age=31536000; includeSubDomains; preload`.
  - *Item 17 (Security Headers)*: Hardened CSP, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`.
  - *Item 18 (Secure Cookies)*: Admin sessions issued via `HttpOnly; Secure; SameSite=Strict; Path=/`.
  - *Item 19 (Debug Mode Disabling)*: Standardized JSON error responses suppressing raw stack traces or internal schema leaks.
  - *Item 20 (Production Configuration)*: Production bindings for D1 database and R2 bucket in `wrangler.toml`.
- **Pure Vector Code Badges Recreation**:
  - Completely recreated the 3 About Us badges (*Experienced Instructors*, *Inclusive Community*, *Holistic Approach*) in pure React / SVG / Tailwind code.
  - Integrated Cormorant Garamond small-caps typography, matching user visual assets perfectly without using raster JPGs.
- **Verification Suites**:
  - `scripts/test_security_hardening.js`: 110 automated assertions passing with 0 failures.
  - `scripts/test_security_audit.js`: 71 automated assertions passing with 0 failures.
  - `scripts/test_security_headers.py`: Full header integrity verified.
  - `scripts/scan_secrets_audit.py`: 0 potential secrets found across repository.

### Changed
- Synchronized `public/data/articles.json` (20 articles) to `data/articles.json`, replacing outdated 12-article version.
- Synchronized `public/blogs/index.html` to root `blogs/index.html`.
- Updated `package.json` with complete test scripts (`test:security`, `test:audit`, `test:headers`, `security:scan`, `verify:all`).
- Moved misplaced test scripts from root to `scripts/` (`test_playwright.py`, `test_playwright.cjs`, `test_local_playwright.py`, `process_assets.py`).
- Moved root test screenshot outputs to `screenshots/` (`playwright_live.png`, `playwright_local_success.png`).
- Master `schema.sql` upgraded with full security constraints from `schema_v5_security.sql`.

### Removed
- **Schedule Page**: Permanently removed `/schedule/` directory and page per user request.
- Fixed all navigation and footer hyperlinks to point to `/classes/`.

