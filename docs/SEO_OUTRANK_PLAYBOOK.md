# SEO Benchmark & Outrank Playbook — Bhuvan Maps Wellness vs. `yogawithsrinatha.com`

**Last Verified:** 2026-12-09
**Target:** `https://www.bhuvanmapswellness.com/`
**Reference Competitor Audited:** `https://yogawithsrinatha.com/`

---

## 1. Competitor Mistakes We Verified & Avoided

| Issue in `yogawithsrinatha.com` | Status on `bhuvanmapswellness.com` |
| :--- | :--- |
| **Empty 1.2 KB Client-Side SPA Shell (`<!--app-html-->`, 0 raw words, 0 raw `<h1>`)** | **PASSED / PROTECTED:** Full pre-rendered semantic HTML on `/`, `/classes/`, `/blogs/`, and all 12 standalone `/blogs/<slug>/` pages with visible `<h1>`, schedule, INR pricing, and FAQs. |
| **Subpages returning identical homepage shell & title** | **PASSED / PROTECTED:** Every route (`/`, `/classes/`, `/gallery/`, `/blogs/`, and all 12 `/blogs/<slug>/`) serves unique `<title>`, `<meta name="description">`, and self-referencing `<link rel="canonical">`. |
| **Client-side JS-only JSON-LD & OpenGraph injection** | **PASSED / PROTECTED:** Static JSON-LD (`YogaStudio`, `Person`, `Course`, `FAQPage`, `Article`, `BreadcrumbList`, `ImageGallery`) and OpenGraph/Twitter tags are emitted directly in initial `<head>`. |
| **45 External / Staging Domain Hotlinked Images (`yoga.dreambuzz.in`)** | **PASSED / PROTECTED:** Zero external/staging image hotlinking; all images (including converted WebP blog/studio assets) are self-hosted on `www.bhuvanmapswellness.com`. |
| **12 Overlapping Sitemap URL Pairs Splitting Equity** | **PASSED / PROTECTED:** Zero overlapping URLs in `sitemap.xml`; legacy overlapping blog slugs are consolidated via 301 redirects in `public/_redirects`. |
| **Thin / Utility Pages (`/terms-conditions/`) in `sitemap.xml`** | **PASSED / PROTECTED:** `/terms/` and `/privacy/` are excluded from `sitemap.xml` and marked `noindex, follow`. |
| **Missing HSTS & Hardened Security Headers** | **PASSED / PROTECTED:** Enforces `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, hardened CSP (no `cdn.tailwindcss.com` or `'unsafe-eval'` on public pages), and `/404.html` (no Soft-404s). |
| **AI Search Visibility (`/llms.txt` + `Course`/`FAQPage` SSR)** | **PASSED / PROTECTED:** Dedicated `/llms.txt` (`text/plain; charset=utf-8`) plus server-rendered `Course` & `FAQPage` schema for ChatGPT/OAI-SearchBot, PerplexityBot, ClaudeBot, and Bing. |

---

## 2. Ongoing Growth & Outrank Playbook (Off-Page & Expansion)

1. **Google Business Profile (Mysuru) & Reviews:**
   - Claim/verify GBP for **Bhuvan Maps Wellness** in Mysuru with identical NAP (`Bhuvan Maps Wellness`, `+91 63642 15251`, `bhuvanyoga@bhuvanmapswellness.com`).
   - Separate studio inquiry hours (`05:45`–`20:00` Mon–Sat) from the 5:45 AM live batch.
   - Collect authentic student Google Reviews mentioning Mysore yoga, posture alignment, and live morning classes.
2. **Authoritative `sameAs` & Directory Citations:**
   - Maintain consistent profiles and backlinks across Google Business Profile, Instagram, YouTube, UrbanPro, and LinkedIn, and include their verified URLs in `#studio` and `#bhuvan` `sameAs` JSON-LD.
3. **Exact-Match Commercial Landing Pages (Future Expansion):**
   - When adding new standalone course landing pages (e.g., `/online-mysore-yoga-classes/`, `/pranayama-breathwork-classes/`, `/corporate-yoga-wellness/`), assign 1 clean canonical URL per distinct search intent without creating overlapping slug pairs.
