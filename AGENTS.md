# AGENTS.md — Persistent Instructions for AI Agents & Pair Programmers

**Project:** Bhuvan Maps Wellness Platform  
**Target Environment:** Cloudflare Pages + Cloudflare Pages Functions + Cloudflare D1 + Cloudflare R2  
**Canonical Production URL:** `https://www.bhuvanmapswellness.com/`  
**Pages Edge URL:** `https://bhuvan-maps-wellness.pages.dev/`  
**Primary Repository Path:** `g:\My Drive\Documents\bhuvanmapswellness`

---

## 1. Prime Directives & Non-Negotiable Rules

1. **Strict Design & Aesthetic Preservation**:
   - Never alter the visual design, palette, layout, fonts, or cozy atmosphere without explicit instruction.
   - The brand aesthetic is defined by sacred Indian heritage, earthy mineral tones (`#162E21`, `#2C4E3A`, `#C2DDD0`, `#FAFAF7`), and elegant typography.
   - **Header Brand Emblem**: NEVER remove, hide, or alter the brand emblem (`images/logo_badge.png?v=3`) or the wordmark (`BHUVAN MAPS WELLNESS`) in the header across any page.

2. **Dual-File Synchronization (Root vs Public)**:
   - Cloudflare Pages is configured with `pages_build_output_dir = "public"`.
   - The root files (`index.html`, `_headers`, `sitemap.xml`, `robots.txt`) and their counterparts in `public/` (`public/index.html`, `public/_headers`, `public/sitemap.xml`, `public/robots.txt`) **MUST ALWAYS REMAIN 100% BYTE-IDENTICAL**.
   - Whenever editing `index.html`, immediately copy/synchronize changes to `public/index.html` (and vice versa).

3. **Pure Code Badges (No Raster Placeholders)**:
   - The 3 About Us badges (*Experienced Instructors*, *Inclusive Community*, *Holistic Approach*) are written in **pure React / SVG / Tailwind code**.
   - Under no circumstances replace them with static images or revert to raster JPG files. If the user requests text, icon, or color edits, modify the JSX code directly.

4. **Zero Secrets in Code or Git**:
   - NEVER hardcode API keys, passwords, JWT secrets, or tokens in source code, scripts, or commit messages.
   - Read all sensitive credentials from environment variables (`env.ADMIN_JWT_SECRET`, `env.GROQ_API_KEY`, `env.GEMINI_API_KEY`, `env.CLOUDFLARE_API_TOKEN`).
   - All scratch scripts must read from `os.environ` or `.env`.

5. **Schedule Page Status**:
   - The `/schedule/` directory and page have been permanently removed per user request.
   - All navigation bars, footer links, and quick banners point to `/classes/` ("Explore All Classes →").
   - Do not re-create `/schedule/` or re-introduce broken links.

---

## 2. Technical Stack & File Map

### Frontend Architecture
- **Framework**: Standalone React 18/19 with Babel transpilation and Tailwind CSS via CDN in production HTML templates.
- **Entry Points**:
  - `public/index.html` & `index.html`: Home page, Hero, Stats, About, Badges, Benefits, Classes Carousel, Pricing, Testimonials, FAQ, Weather Footer.
  - `public/classes/index.html`: Complete interactive course catalog with syllabus and timing modals.
  - `public/gallery/index.html`: Workshop gallery with lightbox inspection and category filters.
  - `public/blogs/index.html`: 20 evidence-based yogic articles with dynamic reader drawer and reading-time counter.
  - `public/terms/index.html` & `public/privacy/index.html`: Legal and studio policy documentation.
  - `public/admin/index.html`: Admin backoffice portal with real-time analytics, student directory, class scheduling, and invoice generator.

### Backend Functions (`functions/api/`)
- `_utils.js`: Central security suite (timingSafeEqual, Web Crypto HMAC-SHA256 JWT, cookie generator, sliding-window rate limiter, CORS origin whitelist, CSRF verification, input sanitizers, XSS escapes, magic bytes file validator).
- `_middleware.js`: Global edge middleware applying CORS, CSRF, and security headers.
- `admin/_middleware.js`: Edge authentication gate for all administrative API routes.
- `admin/login.js`: Authenticates admin users with rate limiting, constant-time verification, and HttpOnly cookies.
- `ai/chat.js`: AI chatbot proxy endpoint with rate limiting, prompt sanitization, and token truncation.
- `ai/verify-receipt.js`: AI receipt parsing with binary magic bytes validation and header-based authentication.
- `payment/youpi.js` & `payment/hyperswitch.js`: Secure payment webhook and transaction validation.

---

## 3. Operational Guidelines for Future AI Agents

1. **Before Modifying Code**:
   - Inspect existing implementations and understand the exact line numbers.
   - Run tests (`node scripts/test_security_hardening.js`, `node scripts/test_security_audit.js`, `python scripts/test_security_headers.py`) to confirm baseline health.

2. **After Modifying Code**:
   - Always run the relevant automated test suite.
   - If frontend files were modified, verify that both root and `public/` files match.
   - Check browser console outputs and Playwright rendering if possible.

3. **Deploying to Cloudflare Pages**:
   - Use `python scratch/deploy.py` or `npx wrangler pages deploy public --project-name=bhuvan-maps-wellness --branch=main --commit-dirty=true`.
   - Never commit API keys or private tokens during deployment.

4. **Preserve Database Relational Integrity**:
   - All D1 queries must strictly use prepared statements (`db.prepare(...).bind(...)`).
   - Dynamic UPDATE queries must validate columns against the whitelists in `functions/api/_utils.js`.
   - Never concatenate user strings directly into SQL queries.

5. **Reporting to the User**:
   - Be concise, direct, and factual.
   - State clearly which files were modified, which tests were run, and the exact pass/fail count.
   - Do not claim a test succeeded unless it was executed and exited with code 0.

