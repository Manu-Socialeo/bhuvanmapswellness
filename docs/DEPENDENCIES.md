# DEPENDENCIES — Package Manifest, Edge Runtime & CDN Catalog

**Project:** Bhuvan Maps Wellness Platform  
**Target Environment:** Cloudflare Pages (Jamstack Edge)  
**Security Status:** Zero Vulnerabilities Detected  
**Last Audited:** November 7, 2026  

---

## 1. Overview & Dependency Architecture

The Bhuvan Maps Wellness platform is architected around a dual-mode development and runtime paradigm:

1. **Standalone Zero-Drift Edge Runtime**:  
   The production deployment serves pre-rendered and high-speed in-browser React 18 applications directly from Cloudflare's global edge network (`public/`). Static assets, CDN bundles, and serverless edge functions operate without requiring a server-side Node.js container or complex runtime dependency graph.
2. **Local Bundling & Development Tooling**:  
   For local modular compilation, Vite, PostCSS, and Tailwind CSS provide hot-module replacement and asset processing.

---

## 2. Direct Runtime Dependencies (`dependencies`)

| Package | Version | Size (Packed) | License | Purpose & Justification |
| :--- | :--- | :--- | :--- | :--- |
| **`react`** | `^18.3.1` | ~6.4 kB | MIT | Core UI component foundation, state management, hooks (`useState`, `useEffect`, `useMemo`). |
| **`react-dom`** | `^18.3.1` | ~130 kB | MIT | DOM rendering layer for React applications into root elements. |
| **`lucide-react`** | `^1.16.0` | ~1.2 MB | ISC | Clean, consistent SVG icon set for navigation, benefits, actions, and status indicators. |
| **`clsx`** | `^2.1.1` | ~1.8 kB | MIT | Lightweight utility for constructing conditional `className` strings cleanly. |
| **`tailwind-merge`** | `^2.5.4` | ~68 kB | MIT | Resolves Tailwind CSS class conflicts intelligently without unintended stylesheet overrides. |
| **`canvas-confetti`** | `^1.9.4` | ~22 kB | ISC | High-performance canvas-based particle celebration effect upon successful booking and enrollment. |

---

## 3. Development Dependencies (`devDependencies`)

| Package | Version | Purpose & Scope |
| :--- | :--- | :--- |
| **`vite`** | `^6.0.1` | Next-generation frontend build tool providing rapid local development server and optimized rollup bundling. |
| **`@vitejs/plugin-react`** | `^4.3.4` | Official Vite plugin for React Fast Refresh and JSX AST transformation. |
| **`tailwindcss`** | `^3.4.15` | Utility-first CSS framework generating atomic design utilities based on `tailwind.config.js`. |
| **`postcss`** | `^8.4.49` | Tool for transforming styles with JS plugins. |
| **`autoprefixer`** | `^10.4.20` | PostCSS plugin to parse CSS and add vendor prefixes according to Can I Use rules. |

---

## 4. Edge CDN & External Runtime Assets

For maximum global edge performance, zero cold starts, and resilience against node_modules lockfile drift, the production web pages integrate verified, integrity-controlled external runtime scripts:

### 4.1 React & Babel Standalone
- **React 18 Production UMD**: `https://unpkg.com/react@18/umd/react.production.min.js`
- **ReactDOM 18 Production UMD**: `https://unpkg.com/react-dom@18/umd/react-dom.production.min.js`
- **Babel Standalone**: `https://unpkg.com/@babel/standalone/babel.min.js` (used for client-side JSX transpilation in standalone edge pages).

### 4.2 Icons & Animations
- **Lucide Icons**: `https://unpkg.com/lucide@latest`
- **Canvas Confetti CDN**: `https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.min.js`

### 4.3 Typography (Google Fonts CDN)
All typography is loaded over HTTPS from Google Fonts (`fonts.googleapis.com` & `fonts.gstatic.com`) with `display=swap`:
- **`Cormorant Garamond`**: Weights 400, 500, 600, 700 (Serif headlines and small-caps badges).
- **`Plus Jakarta Sans`**: Weights 300, 400, 500, 600, 700 (Body typography, labels, and UI components).
- **`Inter`**: Weights 300, 400, 500, 600 (System numerals, tables, and tabular metadata).
- **`Cinzel`**: Weights 400, 600, 700 (Hero brand badges and sacred ornamental accents).

---

## 5. Cloudflare Native Edge Services & APIs

The platform leverages native Cloudflare Workers Edge primitives without external middleware containers:

1. **Cloudflare D1 (SQLite Edge Database)**:
   - Zero-latency distributed relational database.
   - Bound via `env.DB` in `wrangler.toml`.
   - Access: 100% prepared SQL statements via `db.prepare(...).bind(...)`.
2. **Cloudflare R2 (Object Storage)**:
   - S3-compatible, zero-egress cost object storage.
   - Bound via `env.PAYMENT_BUCKET` in `wrangler.toml`.
   - Stores student payment receipts (`payments/`) and uploaded workshop media (`workshops/`).
3. **Web Crypto API (`crypto.subtle`)**:
   - Native V8 engine cryptographic suite.
   - Powers timing-safe HMAC-SHA256 JWT generation and validation without heavy external libraries like `jsonwebtoken`.

---

## 6. Python Test & Automation Tooling

Local automated testing, validation suites, and maintenance scripts leverage Python 3.10+:

| Library / Tool | Version | Purpose |
| :--- | :--- | :--- |
| **`playwright`** | `^1.40` | Headless Chromium browser automation for End-to-End visual regression and functionality tests. |
| **`urllib.request` / `requests`** | Built-in / `^2.31` | HTTP status probing, header verification, and deployment smoke tests. |
| **`hashlib` / `json` / `re`** | Built-in | File hash integrity validation, JSON schema validation, and security regex audits. |

---

## 7. Package Scripts Reference

The `package.json` manifest defines standardized scripts for development and verification:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build --mode production",
  "preview": "vite preview",
  "test:security": "node scripts/test_security_hardening.js",
  "test:audit": "node scripts/test_security_audit.js",
  "test:headers": "python scripts/test_security_headers.py",
  "security:scan": "python scripts/scan_secrets_audit.py",
  "verify:all": "node scripts/test_security_hardening.js && node scripts/test_security_audit.js && python scripts/test_security_headers.py && python scripts/scan_secrets_audit.py"
}
```

---

## 8. Dependency Hygiene & Security Policy

1. **Minimal Surface Area**: Do not introduce dependencies for tasks that can be accomplished using native browser APIs or Web Crypto standards.
2. **Zero Known Vulnerabilities**: Run regular security scans; keep dependencies patched to stable minor releases.
3. **Lockfile Integrity**: When updating packages, ensure lockfiles are generated cleanly without file-system conflicts.

