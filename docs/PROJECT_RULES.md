# PROJECT RULES — Engineering Laws & Operational Constraints

**Project:** Bhuvan Maps Wellness Platform  
**Target Environment:** Cloudflare Pages (Jamstack Edge)  
**Applicability:** All Human Engineers, Pair Programmers & AI Agents  

---

## 1. Prime Invariants & Non-Negotiable Rules

### Rule 1: Visual & Aesthetic Preservation
- **Do not redesign or restyle working components** unless explicitly instructed by the user.
- The aesthetic tone must remain calm, sacred, warm, and authentic to traditional Indian yoga culture.
- **Header Brand Identity**: The header logo (`images/logo_badge.png?v=3`) and brand wordmark (`BHUVAN MAPS WELLNESS`) must **NEVER** be removed, hidden, obscured, or resized across any page.

### Rule 2: Root vs Public Synchronization
- Cloudflare Pages deploys the contents of `public/` (`pages_build_output_dir = "public"` in `wrangler.toml`).
- Root files (`index.html`, `_headers`, `sitemap.xml`, `robots.txt`) and their counterparts in `public/` must remain in exact, verified **1:1 byte-identical synchronization**.
- Any modification to a root HTML or configuration file must be immediately mirrored to `public/`, and vice versa.

### Rule 3: Pure Code Vector Badges (No Raster Images)
- The 3 About Us badges (*Experienced Instructors*, *Inclusive Community*, *Holistic Approach*) are written in **pure React / SVG / Tailwind code**.
- **Never replace them with static images or raster JPGs**. If edits to text, icons, colors, or sizing are required, edit the JSX code directly in `index.html` and `public/index.html`.

### Rule 4: Zero Secrets in Source Code or Git
- **NEVER** commit plain-text API keys, passwords, JWT secrets, database connection strings, or cloud tokens.
- All secrets must be injected at runtime via Cloudflare Pages environment variables (`env.ADMIN_JWT_SECRET`, `env.GROQ_API_KEY`, `env.GEMINI_API_KEY`, etc.).
- Never commit `.env` files. Always maintain [.env.example](file:///g:/My%20Drive/Documents/bhuvanmapswellness/.env.example) with placeholder documentation only.
- Scratch scripts must be stored in `scratch/` (untracked from git) and must read from `os.environ`.

### Rule 5: Permanent Deletion of Schedule Page
- The `/schedule/` directory and page have been permanently removed per user request.
- All navigation links, footer items, and homepage call-to-actions must point to `/classes/` ("Explore All Classes →").
- Do not re-create `/schedule/` or introduce broken links.

---

## 2. Coding & Implementation Standards

### 2.1 Database & Query Guidelines
- **100% Prepared Statements**: Every interaction with Cloudflare D1 must use `db.prepare(...).bind(...)`.
- **Zero String Concatenation**: Never interpolate variables directly into SQL queries (`SELECT * FROM users WHERE id = '${id}'` is strictly prohibited).
- **Column Whitelisting**: Dynamic column updates must validate requested column names against immutable whitelists in `functions/api/_utils.js` (`validateColumnWhitelist`).

### 2.2 Security & Cryptography Standards
- **Constant-Time Comparison**: Use `timingSafeEqual()` from `_utils.js` for comparing passwords, hashes, tokens, and secrets to eliminate timing-attack side channels.
- **Cryptographic Tokens**: JWT tokens must use Web Crypto `HMAC-SHA256` with standard claims (`uid`, `email`, `role`, `iat`, `exp`, `iss`).
- **Input Sanitization**: User inputs must be sanitized using `validateRegistrationInput()`, and HTML strings must be escaped using `escapeHtml()` before rendering or storing.
- **File Uploads**: All file uploads must verify binary magic bytes via `detectMagicBytes()` to ensure true image types (JPEG, PNG, WebP) and strip path traversal characters (`../`, `..\`).

### 2.3 Dependency Policy
- **No Unnecessary Abstractions**: Do not introduce bulky UI libraries, redundant CSS frameworks, or excessive npm packages.
- **Maintain Lean Footprint**: Keep `package.json` minimal and focused on essential build tools and verified utilities.

---

## 3. Operational Protocols for Future AI Agents

1. **Inspect Before Acting**: Always read and verify existing file content before modifying.
2. **Execute Automated Verification**: After making changes, run the test suites:
   - `python scripts/test_security_headers.py`
   - `node scripts/test_security_hardening.js`
   - `node scripts/test_security_audit.js`
   - `python scripts/scan_secrets_audit.py`
3. **Verify Zero Regressions**: Confirm that HTTP status is 200, CSP violations are 0, and responsive mobile layouts render without breakage.
4. **Be Honest in Reporting**: Never report that tests were run or succeeded unless they were actually executed with zero errors.

