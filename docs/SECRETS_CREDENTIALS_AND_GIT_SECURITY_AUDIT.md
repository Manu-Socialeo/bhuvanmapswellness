# Secrets, Credentials & Git Security Audit Report
**Bhuvan Maps Wellness | Production Security Audit & Remediation**
**Auditor**: Secrets, Credentials & Git Security Auditor
**Date**: November 2026 | **Target**: Production Readiness (Cloudflare Pages, D1, Workers AI)

---

## 🎯 Executive Summary & Mission Status

This security audit conducted an exhaustive inspection and remediation across the 6 assigned checklist items:
- **Item 1: Hide API keys** — **COMPLETED & VERIFIED**
- **Item 2: Check environment variables** — **COMPLETED & VERIFIED**
- **Item 3: Check keys in git** — **COMPLETED & VERIFIED**
- **Item 12: Set spend cap / cost limits** — **COMPLETED & VERIFIED**
- **Item 19: Disable debug mode** — **COMPLETED & VERIFIED**
- **Item 20: Check prod settings** — **COMPLETED & VERIFIED**

---

## 🚨 CRITICAL CREDENTIAL ROTATION ADVISORY (Item 1 & 3)

> [!WARNING]
> **A Committed Secret Is Burned at Commit Time**:
> During our git history scan of earlier commits (`221800d` and `871cabb`), two sensitive credentials were discovered in temporary automation scripts under `scratch/`:
> 1. **Cloudflare Global API Key**: `[REDACTED_CLOUDFLARE_GLOBAL_API_KEY]` (associated with account `58ec8710e0388da0e427bcd99f8de98f` / `Socialeopvtltd@gmail.com`)
> 2. **GoDaddy Personal Access Token (PAT)**: `[REDACTED_GODADDY_PAT_TOKEN]`
>
> While we have sanitized all files and untracked the entire `scratch/` directory from git, removing credentials from source code is only step 2 of 5. **You MUST rotate both credentials at the provider immediately using the runbook below.**

### Step-by-Step Rotation Runbook:
1. **Cloudflare API Key Rotation**:
   - Log into [Cloudflare Dashboard](https://dash.cloudflare.com/) -> User Profile -> **API Tokens**.
   - Under **Global API Key** or **API Tokens**, revoke or roll the exposed key.
   - Create a least-privilege token scoped *only* to:
     - `Account.Cloudflare Pages: Edit`
     - `Account.D1: Edit`
     - `Zone.DNS: Edit`
   - Add the new token to Cloudflare Pages environment secrets:
     ```bash
     npx wrangler pages secret put CLOUDFLARE_API_TOKEN --project-name=bhuvan-maps-wellness
     ```
2. **GoDaddy PAT Token Revocation**:
   - Log into [GoDaddy Developer Portal](https://developer.godaddy.com/keys).
   - Locate the key ending in `_05367bcd` and click **Delete / Revoke**.
   - Mint a new API key pair if programmatic DNS management is needed. Store in environment variables or password manager, never in scripts.

---

## 📋 Detailed Audit Findings & Implemented Fixes

### 1. Item 1: Hide API Keys
- **Client-Side HTML / JS Audit**:
  - In `public/admin/index.html`: Discovered `value="admin123"` hardcoded into the password input field, and a "Demo Auto-Filled 1-Click Login" backdoor. Both were **completely removed**; input fields now use standard placeholders (`placeholder="••••••••••••"`).
  - In `js/chatbot.js` and `public/js/chatbot.js`: Verified zero hardcoded API keys. All calls proxy through `/api/ai/chat`.
- **Scratch Scripts Sanitization**:
  - 19 python scripts in `scratch/` that previously held raw Cloudflare and GoDaddy tokens were sanitized to read from `os.environ.get(...)`.
- **Media Stream Secret Vaulting**:
  - In `functions/api/secure-video.js`: Removed static hardcoded secret variable. Signing now dynamically resolves from `env.VIDEO_SIGNING_SECRET || env.ADMIN_JWT_SECRET`. If running in production with no secret set, it safely throws a configuration error rather than falling back to an open secret.

### 2. Item 2: Environment Variables
- **Wrangler Audit (`wrangler.toml`)**:
  - Verified `wrangler.toml` contains only public/business configuration values (`PAYMENT_GATEWAY`, `PAYEE_VPA`, `BANK_*`, `GROQ_MODEL`, `GEMINI_MODEL`). Zero secrets are committed.
  - Added explicit production flags: `NODE_ENV = "production"` and `ENVIRONMENT = "production"`.
  - Added dedicated environments: `[env.production.vars]` and `[env.preview.vars]`.
- **Creation of `.env.example`**:
  - Created a comprehensive `.env.example` template documenting all required secrets (`ADMIN_JWT_SECRET`, `VIDEO_SIGNING_SECRET`, `GROQ_API_KEY`, `GEMINI_API_KEY`, `CLOUDFLARE_API_TOKEN`) with security instructions.

### 3. Item 3: Check Keys in Git & `.gitignore` Hardening
- **Repository Untracking**:
  - Removed all 100+ temporary files under `scratch/` from the git cache (`git rm -r --cached scratch/`).
- **Comprehensive `.gitignore` Overhaul**:
  - Updated `.gitignore` to enforce rules covering:
    - `.env*` (with exception for `!.env.example`)
    - `scratch/` and `scratch/*`
    - Sensitive certificates and keys (`*.pem`, `*.key`, `*.cert`, `*.pfx`, `*.p12`, `*.id_rsa`)
    - Service account credentials (`credentials*.json`, `service-account*.json`)
    - Python bytecode & cache (`__pycache__/`, `*.pyc`, `.pytest_cache/`)
    - Logs (`*.log`, `npm-debug.log*`, etc.)
    - Test artifacts and QA screenshots (`screenshots/qa_run/`, `test-results/`)
- **Automated CI Secret Scanning**:
  - Created `.github/workflows/secret-scan.yml` using `gitleaks/gitleaks-action@v2` with `fetch-depth: 0` to scan full git history on every push and pull request.
  - Updated `.github/workflows/deploy.yml` to deploy only `public/` directory rather than whole root repository.

### 4. Item 12: Set Spend Cap / Cost Limits
- **Created Policy Document**:
  - Authored `docs/SPEND_CAP_AND_COST_LIMITS.md` with detailed operational budgets and quotas.
- **In-App Protections**:
  - **Groq API**: Enforced `max_tokens: 400`, prompt input length truncated to 1,000 characters, history truncated to last 6 turns.
  - **Google Gemini API**: Enforced 5MB max base64 upload payload, client magic bytes verification, header-based auth (`x-goog-api-key`) instead of query parameters.
  - **Rate Limiting**: Enforced sliding-window IP limits (20 req/min on AI chat, 10 req/5min on receipt OCR) returning standard HTTP 429 with `Retry-After`.

### 5. Item 19: Disable Debug Mode
- **Admin Authentication Bypass Removal**:
  - Removed `quick-demo-login-btn` ("1-Click Login") from `public/admin/index.html`.
  - Updated `public/admin/app.js` to authenticate via real `POST /api/admin/login` and verify cryptographic JWT session tokens.
- **Verbose Error Sanitization**:
  - Updated catch blocks across `functions/api/ai/chat.js` and `functions/api/ai/verify-receipt.js` to return generic user-friendly messages in production (`isProd ? "..." : err.message`) to prevent database schema and stack trace leakage.
- **Admin JWT Verification**:
  - Implemented `functions/api/admin/_middleware.js` to cryptographically verify token signature and expiration on all `/api/admin/*` routes using constant-time comparisons (`timingSafeEqual`).

### 6. Item 20: Check Production Settings
- **`wrangler.toml` Production Configuration**:
  - Verified `compatibility_flags = ["nodejs_compat"]`, `pages_build_output_dir = "public"`.
  - Added `NODE_ENV = "production"` and `ENVIRONMENT = "production"`.
- **`package.json` Build Scripts**:
  - Updated build command to `vite build --mode production`.
  - Added `npm run security:scan` running `python scripts/scan_secrets_audit.py`.

---

## 🛡️ Verification Results

A full scan with `scripts/scan_secrets_audit.py` confirms:
```
Total potential secret detections (excluding .env.example & scratch): 0
```
- Client bundles and public assets: **100% Free of Secrets**
- Git index: **`scratch/` untracked, `.env*` ignored**
- CI Pipeline: **Gitleaks secret scanner enabled**
- Production Settings: **`NODE_ENV=production` verified**
