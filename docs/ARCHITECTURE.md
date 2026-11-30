# ARCHITECTURE.md — System Architecture & Technical Design

**System Name:** Bhuvan Maps Wellness Platform  
**Target Platform:** Cloudflare Pages (Jamstack Edge Network)  
**Edge Runtime:** Cloudflare Workers Runtime (`nodejs_compat`)  
**Database:** Cloudflare D1 (Distributed SQLite)  
**Object Storage:** Cloudflare R2  
**Date:** November 2026  

---

## 1. High-Level System Architecture

Bhuvan Maps Wellness utilizes a distributed, serverless Edge architecture deployed globally across Cloudflare's network. The platform combines ultra-low latency static asset delivery with serverless Cloudflare Pages Functions for dynamic APIs, AI orchestration, and relational data persistence.

```mermaid
graph TD
    subgraph ClientLayer["Client Layer (Browser & Devices)"]
        Browser["User Browser / Mobile Device"]
    end

    subgraph CloudflareEdge["Cloudflare Global Anycast Edge Network"]
        CDN["Static Asset CDN (HTML / CSS / JS / WebP)"]
        HeadersEngine["Edge Security Headers Engine (_headers)"]
        Router["Cloudflare Pages Functions Routing Engine"]
        
        subgraph EdgeMiddleware["Edge Middleware Pipeline"]
            GlobalMW["_middleware.js (CORS / CSRF / Security)"]
            AdminMW["admin/_middleware.js (HMAC JWT Guard)"]
            RateLimiter["Sliding-Window Rate Limiter Engine"]
        end

        subgraph ServerlessFunctions["Pages Functions (/functions/api)"]
            AuthFn["/api/admin/login"]
            AdminAPI["/api/admin/* (Overview, Students, Courses, Invoices)"]
            RegisterFn["/api/register"]
            AIChatFn["/api/ai/chat"]
            ReceiptFn["/api/ai/verify-receipt"]
            PaymentFn["/api/payment/* (YouPI / Hyperswitch)"]
            BlogFn["/api/blogs"]
        end
    end

    subgraph PersistenceLayer["Cloudflare Data & Storage Infrastructure"]
        D1[("Cloudflare D1 SQL Database (bhuvan-yoga-db)")]
        R2[("Cloudflare R2 Object Storage (bhuvan-yoga-storage)")]
    end

    subgraph ExternalServices["External Microservices & APIs"]
        MeteoAPI["Open-Meteo API (Mysore Weather & Sun Codes)"]
        GroqAPI["Groq Llama-3 AI Engine"]
        GeminiAPI["Google Gemini 2.0 Flash Vision API"]
        WhatsAppAPI["WhatsApp Business Deep-Links"]
    end

    Browser -->|HTTPS / HSTS| HeadersEngine
    HeadersEngine --> CDN
    HeadersEngine --> Router
    Router --> GlobalMW
    GlobalMW --> RateLimiter
    RateLimiter --> ServerlessFunctions
    RateLimiter --> AdminMW
    AdminMW --> AdminAPI

    ServerlessFunctions --> D1
    ReceiptFn --> R2
    AIChatFn --> GroqAPI
    ReceiptFn --> GeminiAPI
    Browser --> MeteoAPI
    Browser -.-> WhatsAppAPI
```

---

## 2. Frontend Architecture & Rendering Strategy

The frontend architecture follows a hybrid dual-deployment pattern optimized for rapid edge delivery, developer ergonomic simplicity, and zero-downtime static updates:

### 2.1 Production Pre-Compiled React Architecture (`public/` & `js/`)
- Every primary view (`public/index.html`, `public/classes/index.html`, `public/gallery/index.html`, `public/blogs/index.html`, `public/terms/index.html`, `public/privacy/index.html`, `public/admin/index.html`) is structured as a high-performance, edge-optimized document.
- **Pre-Compilation & Build Pipeline (`npm run build`)**: Standalone Node.js pre-compiler (`scripts/build.cjs`) compiles all React JSX into static production bundles (`/js/app.bundle.js`, `/js/classes.bundle.js`, `/js/blogs.bundle.js`), completely eliminating the 2.5 MB `@babel/standalone` runtime download and in-browser compilation CPU blocking.
- **Modular Browser Components**: Shared components (`Navigation.js`, `Footer.js`, `FeatureBadges.js`) are modularized in `public/js/components/` and `js/components/`.
- **State Management**: Localized React Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`) combined with browser `localStorage` caching for non-sensitive student session preferences.
- **Automated Dual-File Synchronization (`npm run sync`)**: Root files (`index.html`, `_headers`, `sitemap.xml`, `robots.txt`, and `js/**`) are maintained in exact 100% byte-identical SHA-256 synchronization with their `public/` counterparts via `scripts/sync_public.py`.

### 2.2 Modular Vite React Component Tree (`src/`)
- A modular React source directory exists in `src/` (`App.jsx`, `components/Navbar.jsx`, `components/Hero.jsx`, `components/About.jsx`, etc.) configured via `vite.config.js` and `tailwind.config.js`.

---

## 3. Backend Edge Functions Architecture (`functions/api/`)

The backend is built natively on Cloudflare Pages Functions using the V8 Workers runtime:

### 3.1 Security Middleware Pipeline
- **Global Middleware (`functions/api/_middleware.js`)**:
  - Dynamically calculates permitted CORS origin (`https://www.bhuvanmapswellness.com`, apex, preview `*.pages.dev`, localhost).
  - Validates `Origin` and `Referer` on all state-changing requests (`POST`, `PUT`, `DELETE`, `PATCH`).
  - Instantly blocks `Sec-Fetch-Site: cross-site` requests with `HTTP 403 Forbidden`.
  - Injects defensive HTTP response headers (`X-Content-Type-Options: nosniff`, `Cache-Control`).
- **Admin Authentication Middleware (`functions/api/admin/_middleware.js`)**:
  - Intercepts all administrative calls under `/api/admin/*`.
  - Verifies presence and cryptographic validity of HMAC-SHA256 tokens (`Bearer <token>` or `admin_token` cookie).
  - Enforces Role-Based Access Control (RBAC): restricts sensitive mutations to `superadmin` and blocks staff from record deletions.

### 3.2 Sliding-Window Rate Limiting Engine (`functions/api/_utils.js`)
- Employs an in-memory token bucket / sliding window indexed by client IP (`CF-Connecting-IP`).
- Automatically throttles abusive callers and injects IETF-standard rate limit headers:
  - `RateLimit-Limit`: Maximum requests permitted per window.
  - `RateLimit-Remaining`: Remaining requests in current window.
  - `RateLimit-Reset`: Seconds remaining until quota renewal.
  - When quota is depleted: Returns `HTTP 429 Too Many Requests` with `Retry-After: <seconds>`.

---

## 4. Database Architecture (Cloudflare D1)

Cloudflare D1 provides distributed SQLite persistence replicated across Cloudflare edge regions. The production schema (`schema_v5_security.sql` and `schema.sql`) enforces full relational integrity:

```mermaid
erDiagram
    ADMIN_USERS ||--o{ AUDIT_LOGS : performs
    USERS ||--o{ REGISTRATIONS : submits
    USERS ||--o{ BOOKINGS : reserves
    USERS ||--o{ INVOICES : billed_to
    USERS ||--o{ ATTENDANCE : attends
    COURSES ||--o{ CLASSES : schedules
    CLASSES ||--o{ BOOKINGS : includes
    CLASSES ||--o{ ATTENDANCE : logs

    ADMIN_USERS {
        text id PK
        text email UK
        text password_hash
        text full_name
        text role
        datetime created_at
        datetime last_login
    }

    USERS {
        text id PK
        text email UK
        text full_name
        text whatsapp
        text role
        text avatar_url
        datetime created_at
    }

    REGISTRATIONS {
        text id PK
        text user_id FK
        text full_name
        text email
        integer age
        real weight
        text gender
        text experience_level
        text whatsapp
        text goal
        text plan_id
        text plan_name
        text amount
        text currency
        text utr_number
        text screenshot_r2_key
        text status
        datetime created_at
    }

    COURSES {
        text id PK
        text title
        text slug UK
        text level
        integer duration_weeks
        real price_inr
        text status
    }

    CLASSES {
        text id PK
        text course_id FK
        text instructor_id
        text title
        text date
        text time_start
        text time_end
        integer capacity
        text status
    }

    BOOKINGS {
        text id PK
        text class_id FK
        text user_id FK
        text status
        datetime created_at
    }

    INVOICES {
        text id PK
        text user_id FK
        text invoice_number UK
        real amount_total
        text currency
        text status
        text pdf_r2_key
        datetime created_at
    }
```

---

## 5. Security & Threat Mitigation Matrix

| Attack Vector | Defense Mechanism | Layer |
|---|---|---|
| **SQL Injection (SQLi)** | 100% prepared statements (`db.prepare().bind()`) + dynamic UPDATE column whitelisting | Backend / D1 |
| **Cross-Site Scripting (XSS)** | `escapeHtml()`, `containsXss()`, HTML character escaping, strict CSP (`object-src 'none'`) | Edge & Client |
| **Cross-Site Request Forgery (CSRF)** | `SameSite=Strict` cookies, `Sec-Fetch-Site` blocking, origin whitelist verification | Edge Middleware |
| **Timing Attacks** | `timingSafeEqual()` constant-time string comparison for passwords, tokens, and hashes | Backend Crypto |
| **Credential & Key Leakage** | Zero keys in client or git; secret scanning CI workflow; serverless proxying | Git / CI / Cloudflare |
| **Brute-Force & Denial of Service** | Sliding-window IP rate limiting (5 req/15min on login, 20 req/min on AI) | Edge Middleware |
| **Clickjacking** | `X-Frame-Options: SAMEORIGIN` on pages, `X-Frame-Options: DENY` on `/api/*` | Edge Headers |
| **MIME Sniffing** | `X-Content-Type-Options: nosniff` on all static and dynamic responses | Edge Headers |
| **Malicious File Uploads** | Raw binary magic byte sniffing (`detectMagicBytes`), path traversal stripping, 5MB limit | Upload Handler / R2 |
| **Man-in-the-Middle (MitM)** | Preloaded HSTS (`max-age=31536000; includeSubDomains; preload`) + HTTPS edge redirect | Transport Layer |

---

## 6. Frontend Component Architecture & Modularization (Phase 2)

To streamline code maintainability, eliminate copy-pasted UI elements across multiple HTML pages, and prepare for future bundling, core UI elements are maintained as single-source components:

### Component Map

| Component | Browser Module (`public/js/components/`) | React Source (`src/components/`) | Responsibility |
|---|---|---|---|
| **Navigation & Header** | `Navigation.js` (`window.BhuvanNavbar`) | `Navbar.jsx` | Brand emblem (`logo_badge.png?v=3`), wordmark (`BHUVAN MAPS WELLNESS`), navigation links, action buttons, mobile drawer menu. |
| **Footer & Studio Bar** | `Footer.js` (`window.BhuvanFooter`) | `Footer.jsx` | Wordmark, emblem, location, contact, explore links, policies, live Mysore weather/time widget, copyright. |
| **Feature Badges** | `FeatureBadges.js` (`window.FeatureBadges`) | `FeatureBadges.jsx` | Pure-code vector SVG badges (Experienced Instructors, Inclusive Community, Holistic Approach). |

### Automated Dual-File & Component Synchronization

The script `scripts/sync_public.py` guarantees 100% byte-for-byte identity across all dual-file pairs and component directories:
1. `index.html` <-> `public/index.html`
2. `_headers` <-> `public/_headers`
3. `sitemap.xml` <-> `public/sitemap.xml`
4. `robots.txt` <-> `public/robots.txt`
5. `js/components/` <-> `public/js/components/`


