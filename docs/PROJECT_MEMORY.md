# PROJECT MEMORY — Bhuvan Maps Wellness

**Document Version:** 2.0.0  
**Last Updated:** November 2026  
**Status:** Production Operational (Hardened & Verified)  
**Production URL:** `https://www.bhuvanmapswellness.com/`  
**Edge Deployment:** `https://bhuvan-maps-wellness.pages.dev/`

---

## 1. Executive Summary & Brand Identity

**Bhuvan Maps Wellness** is an authentic yoga institute and wellness sanctuary situated in the heart of **Mysuru, Karnataka, India**—the global capital of Ashtanga Yoga. Directed by **Bhuvan (E-RYT 500)**, the Shala delivers traditional Ashtanga Vinyasa, Classical Hatha, Pranayama, and Yoga Nidra with modern scientific anatomical precision.

The website serves international and domestic practitioners, providing:
- Course discovery and curriculum inspection.
- Online enrollment with multi-currency payment workflows.
- An interactive AI-powered Shala concierge.
- A library of evidence-based articles on yogic philosophy, biomechanics, and nutrition.
- An edge-secured management portal for student attendance, courses, and financial billing.

---

## 2. Key Architectural Decisions & Evolution

### A. Removal of `/schedule/` Page (November 2026)
- **User Instruction**: *"delete the entire schedule page but the logo on the header be there for now"*.
- **Implementation**:
  - Completely purged `public/schedule/` directory and `public/schedule/index.html`.
  - Removed calendar icon action button from headers across all pages.
  - Redirected quick banner links (`#schedule`) on the homepage to `/classes/` with the label `"Explore All Classes →"`.
  - Removed broken schedule links from the footer navigation across all files.
  - Updated `sitemap.xml` and `public/sitemap.xml`.
  - Brand header emblem (`images/logo_badge.png?v=3`) and wordmark were preserved 100% intact across all pages.

### B. Live Mysuru Weather & Time Widget in Footer (November 2026)
- **User Instruction**: *"also can we put a live realtime weather temp of mysore and time in footer below the email? so it doesn look so empty"*.
- **Implementation**:
  - Embedded real-time weather and Indian Standard Time (IST) widget in the footer directly below the official email.
  - Pulls live temperature and weather condition codes from the Open-Meteo edge API (`latitude=12.2958`, `longitude=76.6394`).
  - Added CSP permission in `_headers` (`connect-src 'self' https://api.open-meteo.com`).
  - Displays formatted temperature (e.g. `24°C Sunny`), live running Mysore time (e.g. `11:45 AM IST`), and a pulsing sage green live status indicator.

### C. Pure Code Recreation of About Us Badges (November 2026)
- **User Instruction**: *"re create the images and make it as our own code rather than photos and i can later tell ypu the edits i dont want these images for the place holders"*.
- **Reference Image**: `media_1794031175366_87c672d3.jpg`.
- **Implementation**:
  - Replaced raster JPGs (`about_badge_instructors.jpg`, `about_badge_community.jpg`, `about_badge_holistic.jpg`) with 100% vector SVG + Tailwind React components.
  - Feature 1: **Experienced Instructors** (Silhouette with combed hair, collar, tie, and 3 arched stars).
  - Feature 2: **Inclusive Community** (Continuous circular clockwise orbit enclosing 4 community members).
  - Feature 3: **Holistic Approach** (Cradling hand below a magnifying leaf framing a blooming 5-petal lotus).
  - Styled with pastel arch containers (`bg-[#EEF4F0]`), white-ringed circular icons (`bg-[#C2DDD0]`), Cormorant Garamond small-caps titles, and hover zoom effects.

### D. 20-Point Security Hardening (November 2026)
- **User Instruction**: Complete hardening across all 20 security points deployed across multiple specialist subagents.
- **Implemented Controls**:
  1. Hide API keys (zero keys on client, proxy all calls via edge functions).
  2. Check env variables (strict `wrangler.toml` vars + `.env.example`).
  3. Check keys in git (`.gitignore` rewritten, Gitleaks CI action, scratch untracked).
  4. Protect admin routes (`functions/api/admin/_middleware.js` blocks unauthenticated traffic with 401).
  5. Add auth (timingSafeEqual, Web Crypto HMAC-SHA256 JWT, timing attack defense).
  6. Check user perms (RBAC privilege hierarchy: superadmin > admin > instructor > staff).
  7. Sanitize user inputs (strict whitelist regexes for names, emails, phones, plans, clamped age/weight).
  8. Protect against XSS (`escapeHtml`, `containsXss` script/event-handler blocker).
  9. SQL injection protect (100% prepared statements with D1 `.bind(...)`, column whitelisting on dynamic UPDATEs).
  10. Check DB rules (SQLite `CHECK(...)` constraints, foreign keys ON with cascades, compound indexes).
  11. Add rate limiting (in-memory sliding-window token-bucket on login, register, chat, payment).
  12. Set spend cap (token caps on Groq/Gemini, 5MB file upload limit, `SPEND_CAP_AND_COST_LIMITS.md`).
  13. Secure file uploads (raw binary magic bytes inspection for JPEG/PNG/WebP, path traversal stripping).
  14. CSRF protection (validates origin/referer on all state-changing methods, Sec-Fetch-Site cross-site blocking).
  15. Check CORS settings (eliminated wildcard `*`, dynamic whitelist for canonical, apex, and pages.dev preview origins).
  16. Enable HTTPS (HSTS preload header `max-age=31536000; includeSubDomains; preload`).
  17. Add security headers (tightened CSP, SAMEORIGIN, nosniff, strict-origin-when-cross-origin, Permissions-Policy).
  18. Secure cookies (`HttpOnly`, `Secure`, `SameSite=Strict` cookie `admin_token`, logout clearing cookie).
  19. Disable debug mode (generic production error traces, strict JWT validation).
  20. Check prod settings (`wrangler.toml` set to `production`, `vite build --mode production`, `pages_build_output_dir = "public"`).

---

## 3. Data Flow & Core Systems

```mermaid
flowchart TD
    Client["Client Browser (Desktop / Mobile)"]
    CF["Cloudflare Edge Network"]
    Headers["_headers (HSTS, CSP, CORS, CORP)"]
    Pages["Static Assets (public/)"]
    Functions["Cloudflare Functions (functions/api/)"]
    Middleware["_middleware.js (Auth, Rate Limiting, CSRF)"]
    D1[("Cloudflare D1 SQL (bhuvan-yoga-db)")]
    R2[("Cloudflare R2 Storage (Receipts)")]
    AI["Groq / Gemini 2.0 AI Engine"]

    Client --> CF
    CF --> Headers
    CF --> Pages
    CF --> Functions
    Functions --> Middleware
    Middleware --> D1
    Middleware --> R2
    Middleware --> AI
```

---

## 4. Current State & Invariants

- **Root & Public Mirroring**: `index.html` and `public/index.html` are identical byte-for-byte.
- **Test Integrity**: All automated security test suites (`test_security_headers.py`, `test_security_hardening.js`, `test_security_audit.js`) execute cleanly with zero failures.
- **Production Build Status**: Verified live at `https://bhuvan-maps-wellness.pages.dev/` and `https://www.bhuvanmapswellness.com/`.

