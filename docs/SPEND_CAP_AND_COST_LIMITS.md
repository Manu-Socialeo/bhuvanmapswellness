# Cloudflare & AI Spend Cap & Cost Limits Governance Guide
**Bhuvan Maps Wellness | Production Security Checklist — Item 12**

This policy defines the financial safeguards, quota limits, rate limits, and spend caps implemented across Cloudflare Workers, Cloudflare Pages, Cloudflare D1, Groq API, and Google Gemini API to prevent denial-of-wallet (DoW) attacks, token exhaustion, and unexpected billing overruns.

---

## 1. Executive Summary: Implemented Guardrails & Budget Ceilings

| Service / Provider | Purpose | Free Tier / Threshold | Recommended Monthly Hard Cap | Alert Triggers | Enforced Safeguards |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Cloudflare Workers / Pages** | Edge Functions & Static Hosting | 100,000 req/day free | **$10.00 / mo** | 75%, 90%, 100% | Sliding-window IP rate limiting (20/min for AI, 10/5min for OCR) |
| **Cloudflare Workers AI** | Native Edge Llama-3.1-8B fallback | 10,000 neurons/day | **$10.00 / mo** | $5.00 / $8.00 / $10.00 | Fallback-only activation when Groq is unreachable |
| **Groq AI (Llama 3.3 70B)** | High-speed yogic assistant chat | ~$0.59 / 1M input tokens | **$15.00 / mo** | $7.50 / $12.00 / $15.00 | Max 400 completion tokens, max 1,000 char prompt input, max 6 history turns |
| **Google Gemini (1.5 Flash)** | Payment receipt multimodal OCR | 15 RPM / 1,500 RPD free tier | **$10.00 / mo** | $5.00 / $8.00 / $10.00 | Max 500 req/day quota, 5MB image limit, client MIME & magic bytes verification |
| **Cloudflare D1 Database** | Serverless SQL DB | 5M reads/day, 100k writes/day | **Included in free/paid** | Free quota alert | Strictly parameterized queries, query result pagination, indexing on foreign keys |
| **Cloudflare R2 Storage** | LMS video storage | 10 GB storage, 1M Class A ops | **$5.00 / mo** | $3.00 / $5.00 | HMAC-SHA256 signed expiring tokens, referer checks, range requests |

---

## 2. Service-by-Service Configuration Runbooks

### A. Cloudflare Workers & Pages Usage Limits
1. Navigate to **Cloudflare Dashboard** -> **Manage Account** -> **Billing** -> **Billing Profile**.
2. Go to **Notifications** -> **Add Notification** -> Select **Usage-Based Billing Alert**.
3. Configure the alert:
   - **Service**: Workers and Pages / Workers AI
   - **Threshold 1**: $5.00 (Email notice)
   - **Threshold 2**: $8.00 (High-priority alert)
   - **Threshold 3**: $10.00 (Hard limit / operational review)
4. In `functions/api/ai/chat.js` and `functions/api/ai/verify-receipt.js`, IP-based sliding window rate limits are enforced in code:
   - `/api/ai/chat`: Max 20 requests per minute per IP.
   - `/api/ai/verify-receipt`: Max 10 requests per 5 minutes per IP.
   - Excessive requests receive standard HTTP `429 Too Many Requests` with `Retry-After` headers.

### B. Groq API Spend Limits
1. Navigate to **[Groq Console](https://console.groq.com/)** -> **Settings** -> **Billing & Spend Management**.
2. Select **Spend Limits**:
   - **Soft Limit**: Set to `$10.00` (triggers email notification to `socialeopvtltd@gmail.com`).
   - **Hard Limit**: Set to `$15.00` (automatically rejects all subsequent API requests once exceeded, protecting your payment method).
3. In-app protections enforced in `functions/api/ai/chat.js`:
   - `max_tokens: 400`: Caps maximum completion length per response.
   - Input question truncated to `1,000 characters`.
   - Conversation history truncated to last 6 turns (max 1,000 chars per turn).
   - AbortController timeout prevents hung connections from consuming worker compute duration.

### C. Google Gemini API Budget & Quotas
1. Navigate to **[Google Cloud Console](https://console.cloud.google.com/)** -> **Billing** -> **Budgets & alerts**.
2. Click **Create Budget**:
   - Scope: Projects using the Gemini API.
   - Amount: Specify **₹1,000 INR** (approx $12 USD) or **$10 USD**.
   - Alert Thresholds: 50%, 80%, 100%.
   - Email recipients: `socialeopvtltd@gmail.com`.
3. In **APIs & Services** -> **Enabled APIs & Services** -> **Generative Language API** -> **Quotas**:
   - Set **Queries per day** to `500` requests per day.
   - Set **Queries per minute** to `10` RPM.
4. In-app protections enforced in `functions/api/ai/verify-receipt.js`:
   - Maximum upload payload limited to `5MB` (`MAX_BASE64_LENGTH = 7,000,000`).
   - Header-based authentication (`x-goog-api-key`) used instead of URL query parameters.
   - Fast fail if image buffer does not match JPEG/PNG/WebP magic bytes before calling Google Gemini.

### D. Cloudflare D1 Database & R2 Storage
1. **D1 Queries**: All queries are parameterized (`.bind()`), preventing runaway Cartesian product joins. Indexes are established on `email`, `schedule_date`, `status`, and `invoice_number` in `schema_v4.sql`.
2. **R2 Signed Streams**: In `functions/api/secure-video.js`, playback tokens expire after 45 minutes, preventing persistent open streaming sessions. Range request headers ensure only requested chunks are streamed.

---

## 3. Incident Response for Spend Spikes
If any billing threshold alert fires:
1. **Inspect Traffic**: Check Cloudflare Web Analytics -> Security / Requests to identify top requesting IP addresses or ASN.
2. **Engage Under Attack Mode**: In Cloudflare Dashboard -> Overview -> Set Security Level to **Under Attack** (enforces Managed Challenge on suspicious requests).
3. **Emergency Disablement**: If an external API key is abused, rotate the key in Cloudflare Secrets:
   ```bash
   npx wrangler pages secret put GROQ_API_KEY --project-name=bhuvan-maps-wellness
   ```
   The application will gracefully fall back to native edge routines without crashing.
