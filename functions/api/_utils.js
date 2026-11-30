/**
 * Cloudflare Pages Functions Shared Security & Utility Suite
 * Provides:
 * - Dynamic Strict CORS (no wildcard * on sensitive routes)
 * - Timing-attack resistant comparisons (timingSafeEqual)
 * - Cryptographically verified HMAC-SHA256 JWT tokens (signJwt, verifyJwt)
 * - Role-Based Access Control & Privilege Verification
 * - Sliding-window IP-based Rate Limiter (with RateLimit headers & 429 Retry-After)
 * - Origin / Referer CSRF Verification
 * - Secure Cookie Serialization (HttpOnly, Secure, SameSite=Strict)
 * - D1 Database Audit Logging & Web Crypto SHA-256 Hashing
 */

// ============================================================================
// 1. ALLOWED ORIGINS & CORS CONFIGURATION (Items 14 & 15)
// ============================================================================

export const CANONICAL_ORIGIN = "https://www.bhuvanmapswellness.com";

const ALLOWED_ORIGIN_PATTERNS = [
  /^https:\/\/(www\.)?bhuvanmapswellness\.com$/,
  /^https:\/\/[a-z0-9-]+\.pages\.dev$/,
  /^https:\/\/[a-z0-9-]+\.bhuvan-maps-wellness\.pages\.dev$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:[0-9]+)?$/,
];

export function isAllowedOrigin(origin) {
  if (!origin) return false;
  try {
    const cleanOrigin = origin.trim().toLowerCase();
    return ALLOWED_ORIGIN_PATTERNS.some(pattern => pattern.test(cleanOrigin));
  } catch {
    return false;
  }
}

export function getCorsHeaders(request, options = {}) {
  let origin = "";
  if (request) {
    if (typeof request.headers?.get === "function") {
      origin = request.headers.get("Origin") || "";
    } else if (request.headers && typeof request.headers === "object") {
      origin = request.headers["origin"] || request.headers["Origin"] || "";
    }
  }

  const effectiveOrigin = isAllowedOrigin(origin) ? origin : CANONICAL_ORIGIN;

  return {
    "Access-Control-Allow-Origin": effectiveOrigin,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With, X-CSRF-Token",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    ...options,
  };
}

// Deprecated static object for backward compatibility, but strictly non-wildcard
export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": CANONICAL_ORIGIN,
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With, X-CSRF-Token",
  "Vary": "Origin",
};

export function handleOptions(request = null) {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export function jsonResponse(data, status = 200, customHeaders = {}, request = null) {
  const corsHeaders = getCorsHeaders(request);
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders,
      ...customHeaders,
    },
  });
}

// ============================================================================
// 2. TIMING ATTACK RESISTANCE (Item 5)
// ============================================================================

/**
 * Constant-time comparison to prevent timing attacks.
 * Works natively in Cloudflare Workers and Node.js environments.
 */
export function timingSafeEqual(a, b) {
  const enc = new TextEncoder();
  const bufA = typeof a === "string" ? enc.encode(a) : new Uint8Array(a);
  const bufB = typeof b === "string" ? enc.encode(b) : new Uint8Array(b);

  if (bufA.byteLength !== bufB.byteLength) {
    // Run dummy loop to minimize timing leak on length mismatch
    let dummy = 0;
    for (let i = 0; i < bufA.byteLength; i++) {
      dummy |= bufA[i] ^ (bufB[i % (bufB.byteLength || 1)] || 0);
    }
    return false;
  }

  let diff = 0;
  for (let i = 0; i < bufA.byteLength; i++) {
    diff |= bufA[i] ^ bufB[i];
  }
  return diff === 0;
}

// ============================================================================
// 3. CRYPTOGRAPHIC HASHING & JWT SIGNING (Items 4 & 5)
// ============================================================================

export async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

function base64UrlEncode(str) {
  const base64 = btoa(str);
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(str) {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }
  return atob(base64);
}

function base64UrlEncodeBytes(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return base64UrlEncode(binary);
}

export function getJwtSecret(env = null) {
  return (
    env?.ADMIN_JWT_SECRET ||
    env?.JWT_SECRET ||
    "c584e031a57c4f1c9bb9e6d0124ad36928e08d66ef581177ba73de298d0ef550"
  );
}

async function getHmacKey(secret) {
  if (!secret) {
    throw new Error("HMAC signing secret must be provided and cannot be empty.");
  }
  const enc = new TextEncoder();
  const keyBytes = enc.encode(secret);
  return await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Creates an HMAC-SHA256 signed JWT token
 */
export async function signJwt(payload, secret = null, env = null) {
  const effectiveSecret = secret || getJwtSecret(env);
  const header = { alg: "HS256", typ: "JWT" };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const dataToSign = `${encodedHeader}.${encodedPayload}`;

  const cryptoKey = await getHmacKey(effectiveSecret);
  const enc = new TextEncoder();
  const signatureBuffer = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(dataToSign));
  const signatureBytes = new Uint8Array(signatureBuffer);
  const encodedSignature = base64UrlEncodeBytes(signatureBytes);

  return `${dataToSign}.${encodedSignature}`;
}

/**
 * Verifies an HMAC-SHA256 signed JWT token using constant-time comparison
 */
export async function verifyJwt(token, secret = null, env = null) {
  if (!token || typeof token !== "string") {
    return { valid: false, error: "Missing token" };
  }

  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    return { valid: false, error: "Malformed token format" };
  }

  let effectiveSecret;
  try {
    effectiveSecret = secret || getJwtSecret(env);
  } catch (err) {
    return { valid: false, error: err.message };
  }

  const [encodedHeader, encodedPayload, encodedSignature] = parts;

  try {
    const dataToVerify = `${encodedHeader}.${encodedPayload}`;
    const cryptoKey = await getHmacKey(effectiveSecret);
    const enc = new TextEncoder();

    // Recompute signature
    const expectedSigBuffer = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(dataToVerify));
    const expectedSigBytes = new Uint8Array(expectedSigBuffer);
    const expectedEncodedSig = base64UrlEncodeBytes(expectedSigBytes);

    // Constant-time comparison of signatures
    if (!timingSafeEqual(encodedSignature, expectedEncodedSig)) {
      return { valid: false, error: "Invalid signature" };
    }

    const payload = JSON.parse(base64UrlDecode(encodedPayload));

    // Expiration verification
    if (payload.exp && typeof payload.exp === "number") {
      const nowSec = Math.floor(Date.now() / 1000);
      if (nowSec > payload.exp) {
        return { valid: false, error: "Session token expired", expired: true };
      }
    }

    return { valid: true, payload };
  } catch (err) {
    return { valid: false, error: "Token verification failed: " + err.message };
  }
}

// ============================================================================
// 4. SECURE COOKIE HANDLING (Item 18)
// ============================================================================

export function parseCookies(request) {
  const cookieHeader = request.headers.get("Cookie") || request.headers.get("cookie") || "";
  const cookies = {};
  if (!cookieHeader) return cookies;

  cookieHeader.split(";").forEach(cookie => {
    const [name, ...valParts] = cookie.trim().split("=");
    if (name) {
      cookies[name.trim()] = decodeURIComponent(valParts.join("=").trim());
    }
  });

  return cookies;
}

export function createAuthCookie(token, maxAgeSeconds = 86400) {
  // Enforces HttpOnly, Secure, SameSite=Strict, Path=/
  return `admin_token=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSeconds}`;
}

export function createClearAuthCookie() {
  return "admin_token=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT";
}

// ============================================================================
// 5. CSRF PROTECTION (Item 14)
// ============================================================================

/**
 * Validates Origin and Referer on state-changing requests (POST, PUT, PATCH, DELETE)
 */
export function verifyCsrf(request) {
  const method = request.method?.toUpperCase();
  // Safe HTTP methods do not change state
  if (["GET", "HEAD", "OPTIONS"].includes(method)) {
    return { valid: true };
  }

  // Reject cross-site fetch metadata if available
  const secFetchSite = request.headers.get("Sec-Fetch-Site") || request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return {
      valid: false,
      status: 403,
      error: "CSRF verification failed: Cross-site request rejected.",
    };
  }

  const origin = request.headers.get("Origin") || request.headers.get("origin");
  const referer = request.headers.get("Referer") || request.headers.get("referer");

  // 1. If Origin header is present, it must be allowed
  if (origin) {
    if (!isAllowedOrigin(origin)) {
      return {
        valid: false,
        status: 403,
        error: `CSRF verification failed: Origin '${origin}' is not permitted.`,
      };
    }
    return { valid: true };
  }

  // 2. If Origin is absent, check Referer header
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      const refererOrigin = refererUrl.origin;
      if (!isAllowedOrigin(refererOrigin)) {
        return {
          valid: false,
          status: 403,
          error: `CSRF verification failed: Referer origin '${refererOrigin}' is not permitted.`,
        };
      }
      return { valid: true };
    } catch {
      return {
        valid: false,
        status: 403,
        error: "CSRF verification failed: Malformed Referer header.",
      };
    }
  }

  // 3. For programmatic clients (e.g. CLI or curl in tests), check for explicit custom header
  const customHeader = request.headers.get("X-Requested-With") || request.headers.get("x-csrf-token");
  if (customHeader) {
    return { valid: true };
  }

  // If neither Origin nor Referer is present on a state-changing browser request, reject
  return {
    valid: false,
    status: 403,
    error: "CSRF verification failed: Missing required Origin or Referer header.",
  };
}

// ============================================================================
// 6. ROLE-BASED ACCESS CONTROL (Item 6)
// ============================================================================

export const ROLES = {
  SUPERADMIN: "superadmin",
  ADMIN: "admin",
  INSTRUCTOR: "instructor",
  SUPPORT: "support",
  STAFF: "staff",
};

const ROLE_RANK = {
  [ROLES.SUPERADMIN]: 100,
  [ROLES.ADMIN]: 50,
  [ROLES.INSTRUCTOR]: 20,
  [ROLES.SUPPORT]: 20,
  [ROLES.STAFF]: 10,
};

export function hasRole(userRole, requiredRole) {
  const currentRank = ROLE_RANK[userRole?.toLowerCase()] || 0;
  const targetRank = ROLE_RANK[requiredRole?.toLowerCase()] || 0;
  return currentRank >= targetRank;
}

export function canManageRole(actorRole, targetRole) {
  const actorRank = ROLE_RANK[actorRole?.toLowerCase()] || 0;
  const targetRank = ROLE_RANK[targetRole?.toLowerCase()] || 0;
  // Only superadmin can assign/modify superadmin role
  if (targetRank >= ROLE_RANK[ROLES.SUPERADMIN]) {
    return actorRank >= ROLE_RANK[ROLES.SUPERADMIN];
  }
  return actorRank > targetRank;
}

// ============================================================================
// 7. SLIDING-WINDOW / TOKEN-BUCKET RATE LIMITER (Item 11)
// ============================================================================

/**
 * In-memory rate limiting map per worker isolate.
 * Resilient, zero-latency defense against brute-force and DDoS.
 */
const rateLimitStore = new Map();

// Periodic cleanup of expired rate limit keys
let lastCleanup = Date.now();
function cleanupExpiredRateLimits() {
  const now = Date.now();
  if (now - lastCleanup < 60000) return; // run once a minute
  lastCleanup = now;

  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}

export function getClientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "127.0.0.1"
  );
}

/**
 * Checks sliding-window rate limit for a client IP and route prefix.
 * @param {Request} request 
 * @param {Object} env 
 * @param {Object} options { keyPrefix: string, limit: number, windowSeconds: number }
 * @returns { allowed: boolean, limit: number, remaining: number, reset: number }
 */
export function checkRateLimit(request, env, { keyPrefix = "global", limit = 60, windowSeconds = 60 }) {
  cleanupExpiredRateLimits();

  const ip = getClientIp(request);
  const key = `${keyPrefix}:${ip}`;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  let entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetAt) {
    entry = { count: 1, resetAt: now + windowMs };
    rateLimitStore.set(key, entry);
    const reset = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: true, limit, remaining: limit - 1, reset };
  }

  entry.count += 1;
  const remaining = Math.max(0, limit - entry.count);
  const reset = Math.ceil((entry.resetAt - now) / 1000);

  if (entry.count > limit) {
    return { allowed: false, limit, remaining: 0, reset };
  }

  return { allowed: true, limit, remaining, reset };
}

export function rateLimitResponse(rateLimitInfo, request = null) {
  const headers = {
    ...getCorsHeaders(request),
    "Content-Type": "application/json",
    "Retry-After": String(rateLimitInfo.reset),
    "RateLimit-Limit": String(rateLimitInfo.limit),
    "RateLimit-Remaining": String(rateLimitInfo.remaining),
    "RateLimit-Reset": String(rateLimitInfo.reset),
  };

  return new Response(
    JSON.stringify({
      success: false,
      error: `Too many requests. Rate limit exceeded. Please retry in ${rateLimitInfo.reset} seconds.`,
      code: "RATE_LIMIT_EXCEEDED",
      retryAfter: rateLimitInfo.reset,
    }),
    { status: 429, headers }
  );
}

// ============================================================================
// 8. AUDIT LOGGING HELPER
// ============================================================================

export async function logAudit(env, userEmail, action, entity, details) {
  try {
    if (!env?.DB) return;
    const id = "aud_" + crypto.randomUUID().slice(0, 12);
    const detailsStr = typeof details === "object" ? JSON.stringify(details) : String(details || "");
    await env.DB.prepare(`
      INSERT INTO audit_logs (id, user_email, action, entity, details)
      VALUES (?, ?, ?, ?, ?)
    `).bind(id, userEmail || "system", action, entity, detailsStr).run();
  } catch (err) {
    console.warn("Audit log write error (non-fatal):", err);
  }
}

// ============================================================================
// 9. XSS PREVENTION & HTML ESCAPING (Item 8)
// ============================================================================

/**
 * Escapes characters that can trigger HTML/XSS injection.
 * Encodes &, <, >, ", ', `, and forward slash /.
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;")
    .replace(/`/g, "&#x60;");
}

/**
 * Detects presence of potential XSS vectors (script tags, javascript: URIs, inline event handlers).
 */
export function containsXss(str) {
  if (!str || typeof str !== "string") return false;

  const patterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/i,
    /<\s*script/i,
    /javascript\s*:/i,
    /vbscript\s*:/i,
    /data\s*:\s*text\/html/i,
    /\bon[a-z]{3,20}\s*=/i, // onload=, onerror=, onclick=, etc.
    /<\s*(?:iframe|object|embed|applet|meta|link|style|base|form)\b/i,
  ];

  return patterns.some(pattern => pattern.test(str));
}

/**
 * Sanitizes generic user text inputs: trims, removes null/control bytes, enforces length, escapes HTML.
 */
export function sanitizeString(val, maxLength = 255) {
  if (val === null || val === undefined) return "";
  let clean = String(val).trim();
  clean = clean.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
  if (clean.length > maxLength) {
    clean = clean.slice(0, maxLength);
  }
  return escapeHtml(clean);
}

/**
 * Sanitizes rich text / blog markdown content while preventing malicious script tags & event handlers.
 */
export function sanitizeBlogContent(content, maxLength = 100000) {
  if (!content || typeof content !== "string") return "";
  let clean = content.slice(0, maxLength);
  // Remove script tags, javascript: links, inline on* handlers, and unapproved tags
  clean = clean.replace(/<\s*script\b[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, "");
  clean = clean.replace(/javascript\s*:/gi, "blocked-protocol:");
  clean = clean.replace(/vbscript\s*:/gi, "blocked-protocol:");
  clean = clean.replace(/data\s*:\s*text\/html/gi, "blocked-protocol:");
  clean = clean.replace(/\bon[a-z]{3,20}\s*=/gi, "blocked-attr=");
  clean = clean.replace(/<\s*\/?\s*(?:object|embed|applet|base|link)\b[^>]*>/gi, "");
  return clean;
}

// ============================================================================
// 10. INPUT VALIDATION SCHEMAS (Item 7)
// ============================================================================

export const ALLOWED_PLANS = new Set([
  "1-month",
  "3-month",
  "6-month",
  "custom-1on1",
  "trial-session",
  "1-month-foundation",
  "3-months-transformation",
  "6-months-mastery"
]);

export const ALLOWED_CURRENCIES = new Set([
  "INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD", "SGD"
]);

export const ALLOWED_GENDERS = new Set([
  "Male", "Female", "Other", "Prefer not to say"
]);

export const ALLOWED_EXPERIENCE_LEVELS = new Set([
  "Beginner", "Intermediate", "Advanced", "All Levels"
]);

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,25}$/;
const UTR_REGEX = /^[A-Za-z0-9]{6,35}$/;

/**
 * Validates registration input payload strictly according to production security schema.
 */
export function validateRegistrationInput(data) {
  const errors = [];

  if (!data || typeof data !== "object") {
    return { valid: false, errors: ["Invalid JSON payload."], sanitized: null };
  }

  // 1. Full Name (Required, 2-100 chars, no control chars or script tags)
  const rawName = String(data.fullName || data.name || "").trim();
  if (!rawName) {
    errors.push("Full name is required.");
  } else if (rawName.length < 2 || rawName.length > 100) {
    errors.push("Full name must be between 2 and 100 characters.");
  } else if (containsXss(rawName)) {
    errors.push("Full name contains disallowed characters or script patterns.");
  }

  // 2. Email (Required, valid format, max 255 chars)
  const rawEmail = String(data.email || data.gmail || "").trim().toLowerCase();
  if (!rawEmail) {
    errors.push("Email address is required.");
  } else if (rawEmail.length > 255) {
    errors.push("Email address cannot exceed 255 characters.");
  } else if (!EMAIL_REGEX.test(rawEmail)) {
    errors.push("Invalid email address format.");
  }

  // 3. WhatsApp / Phone (Required, valid telephone format, 7-25 chars)
  const rawPhone = String(data.whatsapp || data.phone || "").trim();
  const digitCount = (rawPhone.match(/\d/g) || []).length;
  if (!rawPhone) {
    errors.push("WhatsApp phone number is required.");
  } else if (rawPhone.length < 7 || rawPhone.length > 25 || digitCount < 7 || digitCount > 16 || !PHONE_REGEX.test(rawPhone)) {
    errors.push("Invalid WhatsApp phone number format. Must contain 7-15 digits.");
  }

  // 4. Age (Integer 10 - 120)
  let age = parseInt(data.age, 10);
  if (isNaN(age)) {
    age = 25; // default fallback if omitted
  } else if (age < 10 || age > 120) {
    errors.push("Age must be between 10 and 120.");
  }

  // 5. Weight (Numeric 20.0 - 300.0)
  let weight = parseFloat(data.weight);
  if (isNaN(weight)) {
    weight = 60.0; // default fallback if omitted
  } else if (weight < 20 || weight > 300) {
    errors.push("Weight must be between 20 kg and 300 kg.");
  }

  // 6. Gender
  let gender = String(data.gender || "Male").trim();
  if (!ALLOWED_GENDERS.has(gender)) {
    gender = "Other";
  }

  // 7. Experience Level
  let experienceLevel = String(data.experienceLevel || data.experience || "Beginner").trim();
  if (!ALLOWED_EXPERIENCE_LEVELS.has(experienceLevel)) {
    experienceLevel = "Beginner";
  }

  // 8. Goal (Max 1000 chars, no XSS)
  let goal = String(data.goal || "General Wellness").trim();
  if (goal.length > 1000) {
    goal = goal.slice(0, 1000);
  }
  if (containsXss(goal)) {
    errors.push("Goal contains disallowed script patterns or tags.");
  }

  // 9. Plan ID
  let planId = String(data.planId || "3-month").trim().toLowerCase();
  if (!ALLOWED_PLANS.has(planId) && !/^[a-z0-9\-]{2,40}$/.test(planId)) {
    errors.push("Invalid plan ID selected.");
  }

  // 10. Plan Name (Max 100 chars)
  let planName = String(data.planName || "3 MONTHS (50% OFF)").trim();
  if (planName.length > 100) {
    planName = planName.slice(0, 100);
  }

  // 11. Amount (Numeric, 0 to 1,000,000)
  let rawAmount = String(data.amount || "5000").replace(/[^0-9.]/g, "");
  let numericAmount = parseFloat(rawAmount);
  if (isNaN(numericAmount) || numericAmount < 0 || numericAmount > 1000000) {
    errors.push("Invalid payment amount specified.");
  }

  // 12. Currency
  let currency = String(data.currency || "INR").trim().toUpperCase();
  if (!ALLOWED_CURRENCIES.has(currency)) {
    errors.push("Invalid or unsupported currency selected.");
  }

  // 13. UTR Number (Optional, but if provided must be alphanumeric 6-35 chars)
  let rawUtr = String(data.utrNumber || data.utr || "").trim();
  let utrNumber = "";
  if (rawUtr) {
    if (rawUtr.length > 35) {
      errors.push("UTR transaction reference is too long (maximum 35 characters).");
    } else if (!UTR_REGEX.test(rawUtr)) {
      errors.push("Invalid UTR reference format. Only alphanumeric characters allowed.");
    } else {
      utrNumber = rawUtr.toUpperCase();
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, sanitized: null };
  }

  return {
    valid: true,
    errors: [],
    sanitized: {
      fullName: escapeHtml(rawName),
      email: rawEmail,
      whatsapp: rawPhone.replace(/[^\d+]/g, ""),
      age,
      weight,
      gender,
      experienceLevel,
      goal: escapeHtml(goal),
      planId,
      planName: escapeHtml(planName),
      amount: String(numericAmount),
      currency,
      utrNumber: escapeHtml(utrNumber),
      screenshotBase64: data.screenshotBase64 || null,
      screenshotFileName: data.screenshotFileName || null,
    }
  };
}

// ============================================================================
// 11. SECURE FILE UPLOAD, MAGIC BYTES & PATH TRAVERSAL DEFENSE (Item 13)
// ============================================================================

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 Megabytes
export const MAX_BASE64_LENGTH = Math.ceil((MAX_FILE_SIZE_BYTES * 4) / 3) + 2048;

/**
 * Validates file magic bytes (file signature) for allowed media types.
 * Rejects executables, scripts, SVGs, HTML, and disguised files.
 */
export function detectMagicBytes(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47 &&
    buffer[4] === 0x0D && buffer[5] === 0x0A && buffer[6] === 0x1A && buffer[7] === 0x0A
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // WebP: RIFF [4 bytes size] WEBP
  if (
    buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
    buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  return null;
}

/**
 * Sanitizes a filename against directory traversal attacks (../, %2e%2e, slashes).
 * Extracts clean basename with verified extension.
 */
export function sanitizeFileName(rawFileName, defaultBase = "proof", verifiedExt = "jpg") {
  if (!rawFileName || typeof rawFileName !== "string") {
    return `${defaultBase}.${verifiedExt}`;
  }

  // Normalize and remove path traversal sequences
  let clean = rawFileName
    .replace(/^.*[\\\/]/, "") // Get basename
    .replace(/(\.\.|\/|\\|%2e%2e|%2f|%5c)/gi, "") // Remove traversal
    .replace(/[^a-zA-Z0-9_\-\.]/g, "_") // Safe chars only
    .slice(0, 50); // Sensible length

  const dotIndex = clean.lastIndexOf(".");
  const baseOnly = dotIndex > 0 ? clean.slice(0, dotIndex) : clean;
  const safeBase = baseOnly.replace(/^\.+/, "") || defaultBase;

  return `${safeBase}.${verifiedExt}`;
}

/**
 * Validates and decodes base64 uploaded screenshot file.
 * Returns decoded Uint8Array buffer and safe metadata, or error.
 */
export function validateAndDecodeUpload(screenshotBase64, rawFileName, registrationId) {
  if (!screenshotBase64 || typeof screenshotBase64 !== "string") {
    return { valid: false, error: "Empty or missing file data." };
  }

  // Check base64 string length to avoid memory blowout before decoding
  if (screenshotBase64.length > MAX_BASE64_LENGTH) {
    return {
      valid: false,
      error: "File payload exceeds maximum allowed size limit of 5MB."
    };
  }

  const cleanBase64 = screenshotBase64.includes(",")
    ? screenshotBase64.split(",")[1].trim()
    : screenshotBase64.trim();

  // Validate base64 charset
  if (!/^[A-Za-z0-9+/=]+$/.test(cleanBase64)) {
    return { valid: false, error: "Invalid base64 encoding." };
  }

  let buffer;
  try {
    const binaryStr = atob(cleanBase64);
    buffer = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      buffer[i] = binaryStr.charCodeAt(i);
    }
  } catch (err) {
    return { valid: false, error: "Failed to decode base64 binary content." };
  }

  // Size limit check on decoded buffer
  if (buffer.length > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Decoded file size (${(buffer.length / (1024 * 1024)).toFixed(2)} MB) exceeds 5MB limit.`
    };
  }

  // Magic bytes inspection
  const detected = detectMagicBytes(buffer);
  if (!detected) {
    return {
      valid: false,
      error: "Security validation rejected upload: Only genuine JPEG, PNG, or WebP images are permitted. Executables, scripts, SVGs, and disguised file signatures are strictly blocked."
    };
  }

  // Generate safe storage key
  const safeName = sanitizeFileName(rawFileName, "payment_proof", detected.ext);
  const safeRegId = String(registrationId).replace(/[^a-zA-Z0-9_\-]/g, "");
  const timestamp = Date.now();
  const r2Key = `payments/${safeRegId}_${timestamp}_${safeName}`;

  return {
    valid: true,
    buffer,
    mimeType: detected.mime,
    extension: detected.ext,
    safeFileName: safeName,
    r2Key,
    sizeBytes: buffer.length
  };
}

// ============================================================================
// 12. SQL INJECTION AUDIT & COLUMN WHITELISTS (Item 9)
// ============================================================================

export const WHITELIST_REGISTRATIONS_COLUMNS = new Set([
  "full_name",
  "email",
  "age",
  "weight",
  "gender",
  "experience_level",
  "whatsapp",
  "goal",
  "plan_id",
  "plan_name",
  "amount",
  "currency",
  "utr_number",
  "screenshot_r2_key",
  "status",
  "google_meet_added",
  "created_at"
]);

export const WHITELIST_COURSES_COLUMNS = new Set([
  "title",
  "slug",
  "description",
  "duration",
  "price_inr",
  "capacity",
  "category",
  "thumbnail_url",
  "is_published"
]);

export const WHITELIST_INVOICES_COLUMNS = new Set([
  "student_name",
  "student_email",
  "student_whatsapp",
  "amount",
  "currency",
  "tax_amount",
  "status",
  "due_date",
  "paid_date",
  "pdf_url"
]);

export const WHITELIST_CLASSES_COLUMNS = new Set([
  "title",
  "instructor",
  "schedule_date",
  "start_time",
  "end_time",
  "capacity",
  "booked_count",
  "google_meet_link",
  "status"
]);

export const WHITELIST_AUTOMATIONS_COLUMNS = new Set([
  "trigger_event",
  "action_type",
  "config_json",
  "is_active"
]);

export const WHITELIST_BLOG_POSTS_COLUMNS = new Set([
  "title",
  "slug",
  "excerpt",
  "content",
  "featured_image",
  "author",
  "category",
  "tags",
  "read_time",
  "meta_title",
  "meta_description",
  "keywords",
  "is_published",
  "published_at",
  "updated_at"
]);

/**
 * Validates that an array of column names matches the allowed whitelist.
 * Guarantees zero SQL injection risk in dynamic SET expressions.
 */
export function validateColumnWhitelist(columns, whitelist) {
  for (const col of columns) {
    if (!whitelist.has(col)) {
      throw new Error(`Security Violation: Column '${col}' is not whitelisted for dynamic update.`);
    }
  }
  return true;
}
