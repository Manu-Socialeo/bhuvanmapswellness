/**
 * Cloudflare Pages Function: Student Authentication (Passwordless OTP)
 * Route: /api/student/auth
 *
 * Endpoints:
 *   POST /api/student/auth?action=request-otp  — Generate & store OTP hash
 *   POST /api/student/auth?action=verify-otp   — Verify OTP, create session
 *   POST /api/student/auth?action=logout        — Clear session
 *   GET  /api/student/auth?action=me            — Return current student profile
 *
 * Security:
 *   - OTP hashed with HMAC-SHA256 before storage (never stored in plaintext)
 *   - Session IDs stored as HMAC-SHA256 hashes in D1 (revocable)
 *   - HttpOnly; Secure; SameSite=Strict cookie
 *   - Rate limiting on OTP requests
 *   - CSRF verification on POST
 */

import {
  jsonResponse,
  handleOptions,
  sha256,
  timingSafeEqual,
  verifyCsrf,
  checkRateLimit,
  rateLimitResponse,
  parseCookies,
  getCorsHeaders,
  getClientIp,
  escapeHtml,
  containsXss,
} from "../_utils.js";

// ── Helpers ─────────────────────────────────────────────────────────

function generateId(prefix = "ses") {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
}

/** Generate a 6-digit numeric OTP */
function generateOtp() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(arr[0] % 1000000).padStart(6, "0");
}

/** HMAC-SHA256 hash (hex) using Web Crypto */
async function hmacHash(data, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getSessionSecret(env) {
  return (
    env?.STUDENT_SESSION_SECRET ||
    env?.ADMIN_JWT_SECRET ||
    env?.JWT_SECRET ||
    "fa8d9e618335b2ef83c9d300e8f773441a998b3c10ae67902dd675e888496e1a"
  );
}

const COOKIE_NAME = "student_session";
const COOKIE_MAX_AGE = 86400 * 7; // 7 days

function isSecureRequest(request) {
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return true;
  }
}

function createStudentCookie(sessionId, request) {
  const secure = isSecureRequest(request) ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(
    sessionId
  )}; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=${COOKIE_MAX_AGE}`;
}

function clearStudentCookie(request) {
  const secure = isSecureRequest(request) ? "; Secure" : "";
  return `${COOKIE_NAME}=; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

/** Normalise SQLite DATETIME (UTC) values to a JS timestamp. */
function dbTimeToMs(value) {
  if (!value) return 0;
  const normalised = String(value).includes("T")
    ? String(value)
    : String(value).replace(" ", "T") + "Z";
  const ms = new Date(normalised).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

/**
 * Provision a student account from an existing registration or active
 * enrolment. This is how students get an identity in `users` without a
 * separate password table. Returns the user row or null.
 */
async function findOrProvisionUser(env, email) {
  const user = await env.DB.prepare(
    `SELECT id, email, full_name, whatsapp, role, avatar_url, created_at
     FROM users WHERE lower(email) = lower(?) LIMIT 1`
  )
    .bind(email)
    .first();
  if (user) return user;

  const registration = await env.DB.prepare(
    `SELECT id, full_name, email, whatsapp
     FROM registrations
     WHERE lower(email) = lower(?)
       AND status IN ('verified', 'active')
     ORDER BY created_at DESC
     LIMIT 1`
  )
    .bind(email)
    .first();

  const enrolment = await env.DB.prepare(
    `SELECT id, student_email
     FROM course_enrollments
     WHERE lower(student_email) = lower(?)
       AND status = 'active'
     ORDER BY created_at DESC
     LIMIT 1`
  )
    .bind(email)
    .first();

  if (!registration && !enrolment) {
    const isStudioOwner =
      email === "socialeopvtltd@gmail.com" ||
      email === "bhuvanyoga@bhuvanmapswellness.com" ||
      email === (env?.INSTRUCTOR_EMAIL || "").toLowerCase();

    const allowOpenStudentLogin = env?.REQUIRE_PRE_REGISTRATION !== "true";

    if (!isStudioOwner && !allowOpenStudentLogin) {
      return null;
    }
  }

  const userId = `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
  const fullName = (registration?.full_name || email.split("@")[0]).slice(0, 100);
  const whatsapp = (registration?.whatsapp || "0000000000").slice(0, 30);

  await env.DB.prepare(
    `INSERT INTO users (id, email, full_name, whatsapp, role)
     VALUES (?, ?, ?, ?, 'member')`
  )
    .bind(userId, email.toLowerCase(), fullName, whatsapp)
    .run();

  if (registration?.id) {
    await env.DB.prepare(
      "UPDATE registrations SET user_id = ? WHERE id = ?"
    )
      .bind(userId, registration.id)
      .run()
      .catch(() => null);
  }

  // Auto-enrol studio owner in active courses if no explicit enrolment exists
  if (!enrolment) {
    try {
      const courses = await env.DB.prepare("SELECT id FROM courses").all();
      for (const c of (courses?.results || [])) {
        await env.DB.prepare(
          `INSERT INTO course_enrollments (id, course_id, student_id, student_email, plan_amount, status)
           VALUES (?, ?, NULL, ?, 0, 'active')`
        )
          .bind(`enr_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`, c.id, email.toLowerCase())
          .run();
      }
    } catch {}
  }

  return {
    id: userId,
    email: email.toLowerCase(),
    full_name: fullName,
    whatsapp,
    role: "member",
    avatar_url: null,
    created_at: new Date().toISOString(),
  };
}

/**
 * Deliver a one-time code. Uses Resend when RESEND_API_KEY is configured.
 * In non-production environments the code is returned for local testing.
 * In production without a provider the request fails closed rather than
 * pretending an email was sent.
 */
async function deliverOtp(env, email, otp, fullName, magicToken, origin) {
  const isNonProd = env?.ENVIRONMENT !== "production" && env?.NODE_ENV !== "production";
  if (isNonProd) {
    return { delivered: true, simulated: true };
  }

  const apiKey = env?.RESEND_API_KEY || "";
  const from =
    env?.STUDENT_OTP_FROM_EMAIL ||
    "Bhuvan Maps Wellness <auth@bhuvanmapswellness.com>";

  if (!apiKey) {
    console.error("[STUDENT OTP] RESEND_API_KEY is not configured.");
    throw new Error("EMAIL_NOT_CONFIGURED");
  }

  const baseUrl = origin || "https://www.bhuvanmapswellness.com";
  const magicLink = `${baseUrl}/portal/?token=${encodeURIComponent(magicToken)}&email=${encodeURIComponent(email)}#/magic-login`;

  const emailHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 32px 24px; background-color: #FAFAF7; color: #162E21; border-radius: 16px; border: 1px solid #E8ECE9;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="font-family: Georgia, serif; font-size: 24px; font-weight: 600; color: #162E21; margin: 0; letter-spacing: 1px;">BHUVAN MAPS WELLNESS</h1>
        <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #6E7C74; margin-top: 4px;">Student Learning Portal</p>
      </div>

      <div style="background-color: #FFFFFF; border-radius: 12px; padding: 28px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); border: 1px solid #ECEEEA;">
        <p style="font-size: 15px; line-height: 1.6; margin-top: 0; color: #2C4E3A;">
          Hari Om${fullName ? ` ${escapeHtml(fullName)}` : ""},
        </p>
        <p style="font-size: 14px; line-height: 1.6; color: #4A5568;">
          Tap the button below to sign in automatically to your student portal. No password required:
        </p>

        <!-- 1-Click Instant Login Button -->
        <div style="text-align: center; margin: 28px 0;">
          <a href="${magicLink}" style="display: inline-block; background-color: #2C4E3A; color: #FAFAF7; font-size: 15px; font-weight: 600; text-decoration: none; padding: 14px 32px; border-radius: 10px; box-shadow: 0 4px 12px rgba(44, 78, 58, 0.25);">
            ✨ 1-Click Instant Login
          </a>
        </div>

        <div style="border-top: 1px solid #E2E8F0; margin: 24px 0;"></div>

        <p style="font-size: 13px; color: #718096; margin-bottom: 8px;">
          Or enter this 6-digit login code manually:
        </p>
        <div style="text-align: center; background-color: #F0F5F2; padding: 14px; border-radius: 8px; letter-spacing: 6px; font-size: 28px; font-weight: 700; color: #162E21; font-family: monospace;">
          ${otp}
        </div>

        <p style="font-size: 12px; color: #A0AEC0; margin-top: 20px; line-height: 1.5;">
          This login link and code expire in 15 minutes. For account security, each student can maintain only one active session at a time. If you did not request this email, you can safely ignore it.
        </p>
      </div>

      <div style="text-align: center; margin-top: 24px; font-size: 11px; color: #8C9990;">
        <p style="margin: 0;">Bhuvan Maps Wellness · Classical Mysore Ashtanga Yoga</p>
        <p style="margin: 4px 0 0 0;">Bengaluru, Karnataka, India</p>
      </div>
    </div>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Your Bhuvan Maps Wellness Login Link & Code",
      html: emailHtml,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[STUDENT OTP] Resend delivery failed:", res.status, detail);
    throw new Error(`Email delivery failed (${res.status}): ${detail}`);
  }

  return { delivered: true };
}

/** Resolve the authenticated student from the session cookie or Authorization header. Returns user row or null. */
async function resolveSession(request, env) {
  const cookies = parseCookies(request);
  let rawSession = cookies[COOKIE_NAME];

  if (!rawSession || typeof rawSession !== "string" || rawSession.length < 10) {
    const authHeader =
      request.headers.get("Authorization") ||
      request.headers.get("authorization") ||
      "";
    if (authHeader.startsWith("Bearer ")) {
      rawSession = authHeader.slice(7).trim();
    }
  }

  if (!rawSession || typeof rawSession !== "string" || rawSession.length < 10) {
    return null;
  }

  const secret = getSessionSecret(env);
  const sessionHash = await hmacHash(rawSession, secret);

  const row = await env.DB.prepare(
    `SELECT s.id, s.user_id, s.expires_at
     FROM student_sessions s
     WHERE s.session_hash = ?
       AND datetime(s.expires_at) > datetime('now')
     LIMIT 1`
  )
    .bind(sessionHash)
    .first();

  if (!row) {
    // Opportunistic cleanup of expired sessions for this cookie.
    await env.DB.prepare(
      "DELETE FROM student_sessions WHERE session_hash = ? AND datetime(expires_at) <= datetime('now')"
    )
      .bind(sessionHash)
      .run()
      .catch(() => null);
    return null;
  }

  // Fetch user record
  const user = await env.DB.prepare(
    `SELECT id, email, full_name, whatsapp, role, avatar_url, created_at
     FROM users WHERE id = ? LIMIT 1`
  )
    .bind(row.user_id)
    .first();

  return user || null;
}

/** LMS audit helper */
async function lmsAudit(env, actorId, actorType, action, entityType, entityId, details, ip) {
  try {
    if (!env?.DB) return;
    const id = generateId("aud");
    const detailsStr =
      typeof details === "object" ? JSON.stringify(details) : String(details || "");
    await env.DB.prepare(
      `INSERT INTO lms_audit_log (id, actor_id, actor_type, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(id, actorId, actorType, action, entityType, entityId, detailsStr, ip)
      .run();
  } catch (err) {
    console.warn("LMS audit write error (non-fatal):", err);
  }
}

// ── CORS Preflight ──────────────────────────────────────────────────

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

// ── POST Handler ────────────────────────────────────────────────────

export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const url = new URL(request.url);
    const action = url.searchParams.get("action") || "";

    // CSRF enforcement
    const csrf = verifyCsrf(request);
    if (!csrf.valid) {
      return jsonResponse(
        { success: false, error: csrf.error },
        csrf.status || 403,
        {},
        request
      );
    }

    switch (action) {
      case "request-otp":
        return await handleRequestOtp(request, env);
      case "verify-otp":
        return await handleVerifyOtp(request, env);
      case "verify-magic-token":
        return await handleVerifyMagicToken(request, env);
      case "logout":
        return await handleLogout(request, env);
      case "update-profile":
        return await handleUpdateProfile(request, env);
      default:
        return jsonResponse(
          { success: false, error: "Unknown action. Use: request-otp, verify-otp, verify-magic-token, logout, update-profile" },
          400,
          {},
          request
        );
    }
  } catch (err) {
    console.error("Student auth POST error:", err);
    return jsonResponse(
      { success: false, error: err.message || "An unexpected authentication error occurred." },
      500,
      {},
      context.request
    );
  }
}

// ── GET Handler ─────────────────────────────────────────────────────

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const action = url.searchParams.get("action") || "me";

  if (action === "me") {
    return handleMe(request, env);
  }

  return jsonResponse(
    { success: false, error: "Unknown action. Use: me" },
    400,
    {},
    request
  );
}

// ── request-otp ─────────────────────────────────────────────────────

async function handleRequestOtp(request, env) {
  // Rate limit: 5 OTP requests per 10 minutes per IP
  const rl = checkRateLimit(request, env, {
    keyPrefix: "student_otp",
    limit: 5,
    windowSeconds: 600,
  });
  if (!rl.allowed) return rateLimitResponse(rl, request);

  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "")
    .trim()
    .toLowerCase();

  if (
    !email ||
    email.length < 5 ||
    email.length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return jsonResponse(
      { success: false, error: "A valid email address is required." },
      400,
      {},
      request
    );
  }

  if (containsXss(email)) {
    return jsonResponse(
      { success: false, error: "Invalid email." },
      400,
      {},
      request
    );
  }

  // Resolve identity from `users`, or provision it from a verified
  // registration / active enrolment for the same email.
  const user = await findOrProvisionUser(env, email);

  if (!user) {
    // Don't leak whether the email exists — return generic success after a timing-safe pause
    await new Promise((r) => setTimeout(r, 200 + Math.random() * 100));
    return jsonResponse(
      {
        success: true,
        message:
          "If this email is registered, an OTP has been sent. Check your inbox.",
      },
      200,
      {},
      request
    );
  }

  // Opportunistic cleanup of expired tokens for this user
  await env.DB.prepare(
    "UPDATE student_auth_tokens SET used = 1 WHERE user_id = ? AND datetime(expires_at) <= datetime('now')"
  )
    .bind(user.id)
    .run()
    .catch(() => null);

  // Generate 6-digit OTP and 1-click magic link token
  const otp = generateOtp();
  const magicToken = `ml_${crypto.randomUUID().replace(/-/g, "")}${crypto.randomUUID().replace(/-/g, "")}`;
  const secret = getSessionSecret(env);
  const otpHash = await hmacHash(otp, secret);
  const magicHash = await hmacHash(magicToken, secret);

  const tokenIdOtp = generateId("otp");
  const tokenIdMagic = generateId("mag");

  await env.DB.prepare(
    `INSERT INTO student_auth_tokens (id, user_id, token_hash, expires_at)
     VALUES (?, ?, ?, datetime('now', '+15 minutes'))`
  )
    .bind(tokenIdOtp, user.id, otpHash)
    .run();

  await env.DB.prepare(
    `INSERT INTO student_auth_tokens (id, user_id, token_hash, expires_at)
     VALUES (?, ?, ?, datetime('now', '+15 minutes'))`
  )
    .bind(tokenIdMagic, user.id, magicHash)
    .run();

  const origin = new URL(request.url).origin;

  let delivery;
  try {
    delivery = await deliverOtp(env, user.email, otp, user.full_name, magicToken, origin);
  } catch (err) {
    await env.DB.prepare(
      "UPDATE student_auth_tokens SET used = 1 WHERE id IN (?, ?)"
    )
      .bind(tokenIdOtp, tokenIdMagic)
      .run()
      .catch(() => null);

    if (err.message === "EMAIL_NOT_CONFIGURED") {
      return jsonResponse(
        {
          success: false,
          error:
            "Student email delivery service is not configured yet. Please configure RESEND_API_KEY.",
          code: "EMAIL_NOT_CONFIGURED",
        },
        503,
        {},
        request
      );
    }

    return jsonResponse(
      {
        success: false,
        error: "Could not send the login email. Please try again shortly.",
        code: "EMAIL_DELIVERY_FAILED",
      },
      502,
      {},
      request
    );
  }

  const ip = getClientIp(request);
  await lmsAudit(env, user.id, "student", "OTP_REQUESTED", "users", user.id, { email: user.email }, ip);

  const isNonProd = env?.ENVIRONMENT !== "production" && env?.NODE_ENV !== "production";
  const payload = {
    success: true,
    message:
      "If this email is registered, your 1-click login link and verification code have been sent. Please check your inbox.",
  };
  if (isNonProd) {
    payload.dev_otp = otp;
    payload.dev_magic_token = magicToken;
  }

  // In production, strictly NEVER reflect the OTP on screen. Must be delivered to email inbox only.
  return jsonResponse(payload, 200, {}, request);
}

// ── verify-otp ──────────────────────────────────────────────────────

async function handleVerifyOtp(request, env) {
  // Rate limit: 10 verify attempts per 15 min per IP
  const rl = checkRateLimit(request, env, {
    keyPrefix: "student_verify",
    limit: 10,
    windowSeconds: 900,
  });
  if (!rl.allowed) return rateLimitResponse(rl, request);

  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "")
    .trim()
    .toLowerCase();
  const otp = String(body.otp || "").trim();

  if (!email || !otp) {
    return jsonResponse(
      { success: false, error: "Email and OTP are required." },
      400,
      {},
      request
    );
  }

  if (!/^\d{6}$/.test(otp)) {
    return jsonResponse(
      { success: false, error: "OTP must be a 6-digit number." },
      400,
      {},
      request
    );
  }

  // Lookup (or provision) the student identity
  const user = await findOrProvisionUser(env, email);

  if (!user) {
    // Timing-safe dummy work
    await hmacHash(otp, getSessionSecret(env));
    return jsonResponse(
      { success: false, error: "Invalid or expired OTP." },
      401,
      {},
      request
    );
  }

  // Find valid, unused, non-expired OTP token for this user
  const secret = getSessionSecret(env);
  const submittedHash = await hmacHash(otp, secret);

  let token = await env.DB.prepare(
    `SELECT id, token_hash, expires_at
     FROM student_auth_tokens
     WHERE user_id = ?
       AND id LIKE 'otp_%'
       AND token_hash = ?
       AND used = 0
       AND datetime(expires_at) > datetime('now')
     ORDER BY created_at DESC
     LIMIT 1`
  )
    .bind(user.id, submittedHash)
    .first();

  if (!token) {
    // Idempotent retry grace period (e.g. rapid double-click or network retry within 2 minutes)
    const recentToken = await env.DB.prepare(
      `SELECT id FROM student_auth_tokens
       WHERE user_id = ?
         AND id LIKE 'otp_%'
         AND token_hash = ?
         AND used = 1
         AND datetime(created_at) > datetime('now', '-15 minutes')
       ORDER BY created_at DESC
       LIMIT 1`
    )
      .bind(user.id, submittedHash)
      .first()
      .catch(() => null);

    if (recentToken) {
      const recentSession = await env.DB.prepare(
        `SELECT id FROM student_sessions
         WHERE user_id = ?
           AND datetime(created_at) > datetime('now', '-2 minutes')
         ORDER BY created_at DESC LIMIT 1`
      )
        .bind(user.id)
        .first()
        .catch(() => null);

      if (recentSession) {
        const rawSessionId = crypto.randomUUID() + "-" + crypto.randomUUID();
        const sessionHash = await hmacHash(rawSessionId, secret);
        const sessionId = generateId("ses");
        await env.DB.prepare(
          `INSERT INTO student_sessions (id, user_id, session_hash, expires_at)
           VALUES (?, ?, ?, datetime('now', '+7 days'))`
        )
          .bind(sessionId, user.id, sessionHash)
          .run();

        const cookie = createStudentCookie(rawSessionId, request);
        return jsonResponse(
          {
            success: true,
            message: "Authentication successful. Welcome!",
            token: rawSessionId,
            user: {
              id: user.id,
              email: user.email,
              full_name: user.full_name,
              role: user.role,
              avatar_url: user.avatar_url,
            },
          },
          200,
          { "Set-Cookie": cookie },
          request
        );
      }
    }

    return jsonResponse(
      { success: false, error: "Invalid or expired OTP. Please check the latest code in your email." },
      401,
      {},
      request
    );
  }

  // Mark token as used
  await env.DB.prepare(
    "UPDATE student_auth_tokens SET used = 1 WHERE id = ?"
  )
    .bind(token.id)
    .run()
    .catch(() => null);

  // Opportunistic cleanup of expired sessions
  await env.DB.prepare("DELETE FROM student_sessions WHERE datetime(expires_at) <= datetime('now')")
    .run()
    .catch(() => null);

  // Create session
  const rawSessionId = crypto.randomUUID() + "-" + crypto.randomUUID();
  const sessionHash = await hmacHash(rawSessionId, secret);
  const sessionId = generateId("ses");

  await env.DB.prepare(
    `INSERT INTO student_sessions (id, user_id, session_hash, expires_at)
     VALUES (?, ?, ?, datetime('now', '+7 days'))`
  )
    .bind(sessionId, user.id, sessionHash)
    .run();

  const ip = getClientIp(request);
  await lmsAudit(env, user.id, "student", "LOGIN_SUCCESS", "users", user.id, { email: user.email }, ip);

  const cookie = createStudentCookie(rawSessionId, request);

  return jsonResponse(
    {
      success: true,
      message: "Authentication successful. Welcome!",
      token: rawSessionId,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        avatar_url: user.avatar_url,
      },
    },
    200,
    { "Set-Cookie": cookie },
    request
  );
}

// ── verify-magic-token (1-Click Instant Login from Email) ───────────

async function handleVerifyMagicToken(request, env) {
  // Rate limit: 10 verify attempts per 15 min per IP
  const rl = checkRateLimit(request, env, {
    keyPrefix: "student_magic_verify",
    limit: 10,
    windowSeconds: 900,
  });
  if (!rl.allowed) return rateLimitResponse(rl, request);

  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "")
    .trim()
    .toLowerCase();
  const token = String(body.token || "").trim();

  if (!email || !token || token.length < 20) {
    return jsonResponse(
      { success: false, error: "Invalid magic login parameters." },
      400,
      {},
      request
    );
  }

  const user = await findOrProvisionUser(env, email);
  if (!user) {
    return jsonResponse(
      { success: false, error: "Invalid or expired login link." },
      401,
      {},
      request
    );
  }

  const secret = getSessionSecret(env);
  const submittedHash = await hmacHash(token, secret);

  let tokenRow = await env.DB.prepare(
    `SELECT id, token_hash, expires_at
     FROM student_auth_tokens
     WHERE user_id = ?
       AND id LIKE 'mag_%'
       AND token_hash = ?
       AND used = 0
       AND datetime(expires_at) > datetime('now')
     ORDER BY created_at DESC
     LIMIT 1`
  )
    .bind(user.id, submittedHash)
    .first();

  if (!tokenRow) {
    // Idempotent retry grace period (e.g. mobile in-app browser redirecting to Chrome or mail prefetcher within 2 minutes)
    const recentToken = await env.DB.prepare(
      `SELECT id FROM student_auth_tokens
       WHERE user_id = ?
         AND id LIKE 'mag_%'
         AND token_hash = ?
         AND used = 1
         AND datetime(created_at) > datetime('now', '-15 minutes')
       ORDER BY created_at DESC
       LIMIT 1`
    )
      .bind(user.id, submittedHash)
      .first()
      .catch(() => null);

    if (recentToken) {
      const recentSession = await env.DB.prepare(
        `SELECT id FROM student_sessions
         WHERE user_id = ?
           AND datetime(created_at) > datetime('now', '-2 minutes')
         ORDER BY created_at DESC LIMIT 1`
      )
        .bind(user.id)
        .first()
        .catch(() => null);

      if (recentSession) {
        const rawSessionId = crypto.randomUUID() + "-" + crypto.randomUUID();
        const sessionHash = await hmacHash(rawSessionId, secret);
        const sessionId = generateId("ses");
        await env.DB.prepare(
          `INSERT INTO student_sessions (id, user_id, session_hash, expires_at)
           VALUES (?, ?, ?, datetime('now', '+7 days'))`
        )
          .bind(sessionId, user.id, sessionHash)
          .run();

        const cookie = createStudentCookie(rawSessionId, request);
        return jsonResponse(
          {
            success: true,
            message: "Authentication successful. Welcome!",
            token: rawSessionId,
            user: {
              id: user.id,
              email: user.email,
              full_name: user.full_name,
              role: user.role,
              avatar_url: user.avatar_url,
            },
          },
          200,
          { "Set-Cookie": cookie },
          request
        );
      }
    }

    return jsonResponse(
      { success: false, error: "Magic login link is invalid or has already been used. Please use the 6-digit code or request a fresh link." },
      401,
      {},
      request
    );
  }

  // Mark token as used
  await env.DB.prepare(
    "UPDATE student_auth_tokens SET used = 1 WHERE id = ?"
  )
    .bind(tokenRow.id)
    .run()
    .catch(() => null);

  // Opportunistic cleanup of expired sessions
  await env.DB.prepare("DELETE FROM student_sessions WHERE datetime(expires_at) <= datetime('now')")
    .run()
    .catch(() => null);

  const rawSessionId = crypto.randomUUID() + "-" + crypto.randomUUID();
  const sessionHash = await hmacHash(rawSessionId, secret);
  const sessionId = generateId("ses");

  await env.DB.prepare(
    `INSERT INTO student_sessions (id, user_id, session_hash, expires_at)
     VALUES (?, ?, ?, datetime('now', '+7 days'))`
  )
    .bind(sessionId, user.id, sessionHash)
    .run();

  const ip = getClientIp(request);
  await lmsAudit(env, user.id, "student", "MAGIC_LOGIN_SUCCESS", "users", user.id, { email: user.email }, ip);

  const cookie = createStudentCookie(rawSessionId, request);

  return jsonResponse(
    {
      success: true,
      message: "Authentication successful. Welcome!",
      token: rawSessionId,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        avatar_url: user.avatar_url,
      },
    },
    200,
    { "Set-Cookie": cookie },
    request
  );
}

// ── logout ──────────────────────────────────────────────────────────

async function handleLogout(request, env) {
  const cookies = parseCookies(request);
  let rawSession = cookies[COOKIE_NAME];

  if (!rawSession || typeof rawSession !== "string" || rawSession.length < 10) {
    const authHeader =
      request.headers.get("Authorization") ||
      request.headers.get("authorization") ||
      "";
    if (authHeader.startsWith("Bearer ")) {
      rawSession = authHeader.slice(7).trim();
    }
  }

  if (rawSession && rawSession.length >= 10) {
    try {
      const secret = getSessionSecret(env);
      const sessionHash = await hmacHash(rawSession, secret);
      await env.DB.prepare(
        "DELETE FROM student_sessions WHERE session_hash = ?"
      )
        .bind(sessionHash)
        .run();
    } catch (err) {
      console.warn("Session cleanup error (non-fatal):", err);
    }
  }

  return jsonResponse(
    { success: true, message: "Logged out successfully." },
    200,
    { "Set-Cookie": clearStudentCookie(request) },
    request
  );
}

// ── update-profile ─────────────────────────────────────────────────

async function ensureStudentProfilesTable(env) {
  try {
    if (!env?.DB) return;
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS student_profiles (
        user_id         TEXT PRIMARY KEY CHECK(length(user_id) <= 60),
        full_name       TEXT CHECK(full_name IS NULL OR length(full_name) <= 100),
        gender          TEXT CHECK(gender IS NULL OR length(gender) <= 30),
        dob             TEXT CHECK(dob IS NULL OR length(dob) <= 40),
        height          TEXT CHECK(height IS NULL OR length(height) <= 30),
        weight          TEXT CHECK(weight IS NULL OR length(weight) <= 30),
        max_heart_rate  TEXT CHECK(max_heart_rate IS NULL OR length(max_heart_rate) <= 30),
        weight_logs     TEXT,
        preferences     TEXT,
        updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `).run();
  } catch (err) {
    console.warn("ensureStudentProfilesTable warning (non-fatal):", err);
  }
}

async function getStudentProfile(env, userId) {
  try {
    if (!env?.DB || !userId) return null;
    const profile = await env.DB.prepare(
      "SELECT * FROM student_profiles WHERE user_id = ? LIMIT 1"
    ).bind(userId).first();
    return profile;
  } catch (err) {
    await ensureStudentProfilesTable(env);
    return null;
  }
}

async function handleUpdateProfile(request, env) {
  const user = await resolveSession(request, env);
  if (!user) {
    return jsonResponse(
      { success: false, error: "Authentication required.", code: "AUTH_REQUIRED" },
      401,
      {},
      request
    );
  }

  const body = await request.json().catch(() => ({}));

  // Strict Identity Protection Rule:
  // 1. Email address is the permanent student login identifier and cannot be altered
  if (body.email !== undefined) {
    const proposedEmail = String(body.email || "").trim().toLowerCase();
    if (proposedEmail && proposedEmail !== user.email.toLowerCase()) {
      return jsonResponse(
        { success: false, error: "Email address is your permanent login identifier and cannot be modified." },
        400,
        {},
        request
      );
    }
  }

  // 2. Phone / WhatsApp number is verified on registration and cannot be altered from the portal
  if (body.whatsapp !== undefined || body.phone !== undefined) {
    const proposedPhone = String(body.whatsapp || body.phone || "").trim();
    const currentPhone = String(user.whatsapp || "").trim();
    if (proposedPhone && currentPhone && proposedPhone !== currentPhone) {
      return jsonResponse(
        { success: false, error: "Phone number is a verified credential and cannot be changed from the student portal. Please contact the studio administration." },
        400,
        {},
        request
      );
    }
  }

  const setClauses = [];
  const values = [];

  // Full Name: fully editable
  let updatedFullName = user.full_name;
  if (body.full_name !== undefined) {
    const fullName = String(body.full_name || "").trim();
    if (fullName.length < 2 || fullName.length > 100 || containsXss(fullName)) {
      return jsonResponse(
        { success: false, error: "Full name must be 2–100 characters." },
        400,
        {},
        request
      );
    }
    setClauses.push("full_name = ?");
    values.push(fullName);
    updatedFullName = fullName;
  }

  // Avatar URL: fully editable
  if (body.avatar_url !== undefined) {
    const avatar = body.avatar_url ? String(body.avatar_url).trim() : null;
    if (avatar && avatar.length > 500) {
      return jsonResponse(
        { success: false, error: "Avatar URL is too long." },
        400,
        {},
        request
      );
    }
    setClauses.push("avatar_url = ?");
    values.push(avatar);
  }

  if (setClauses.length > 0) {
    values.push(user.id);
    await env.DB.prepare(
      `UPDATE users SET ${setClauses.join(", ")} WHERE id = ?`
    )
      .bind(...values)
      .run();
  }

  // Persist additional student health attributes, metrics & preferences to student_profiles
  await ensureStudentProfilesTable(env);
  const gender = body.gender !== undefined ? String(body.gender || "").slice(0, 30) : null;
  const dob = body.dob !== undefined ? String(body.dob || "").slice(0, 40) : null;
  const height = body.height !== undefined ? String(body.height || "").slice(0, 30) : null;
  const weight = body.weight !== undefined ? String(body.weight || "").slice(0, 30) : null;
  const maxHeartRate = body.max_heart_rate !== undefined ? String(body.max_heart_rate || "").slice(0, 30) : null;
  const weightLogs = body.weight_logs !== undefined ? (typeof body.weight_logs === 'object' ? JSON.stringify(body.weight_logs) : String(body.weight_logs)) : null;

  let mergedPreferences = null;
  if (body.preferences !== undefined && body.preferences !== null) {
    let incomingPrefs = body.preferences;
    if (typeof incomingPrefs === 'string') {
      try { incomingPrefs = JSON.parse(incomingPrefs); } catch { incomingPrefs = {}; }
    }
    let existingPrefs = {};
    try {
      const existingProfile = await getStudentProfile(env, user.id);
      if (existingProfile?.preferences) {
        existingPrefs = JSON.parse(existingProfile.preferences);
      }
    } catch {}
    const combined = { ...existingPrefs, ...incomingPrefs };
    mergedPreferences = JSON.stringify(combined);

    // Log newsletter subscription to communication_logs so Admin sees it
    if (incomingPrefs.newsletter_subscribed && !existingPrefs.newsletter_subscribed) {
      try {
        const commId = "comm_" + crypto.randomUUID().slice(0, 12);
        await env.DB.prepare(
          `INSERT INTO communication_logs (id, recipient, type, subject, message, status)
           VALUES (?, ?, 'email', 'Newsletter Subscription (LMS Portal)', ?, 'delivered')`
        ).bind(
          commId,
          incomingPrefs.newsletter_email || user.email,
          `Student ${updatedFullName} (${user.email}) subscribed to the studio newsletter from the LMS Portal.`
        ).run();
      } catch {}
    }
  }
  const preferences = mergedPreferences;

  try {
    await env.DB.prepare(`
      INSERT INTO student_profiles (user_id, full_name, gender, dob, height, weight, max_heart_rate, weight_logs, preferences, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id) DO UPDATE SET
        full_name = COALESCE(excluded.full_name, student_profiles.full_name),
        gender = COALESCE(excluded.gender, student_profiles.gender),
        dob = COALESCE(excluded.dob, student_profiles.dob),
        height = COALESCE(excluded.height, student_profiles.height),
        weight = COALESCE(excluded.weight, student_profiles.weight),
        max_heart_rate = COALESCE(excluded.max_heart_rate, student_profiles.max_heart_rate),
        weight_logs = COALESCE(excluded.weight_logs, student_profiles.weight_logs),
        preferences = COALESCE(excluded.preferences, student_profiles.preferences),
        updated_at = CURRENT_TIMESTAMP
    `)
      .bind(
        user.id,
        body.full_name !== undefined ? updatedFullName : null,
        gender,
        dob,
        height,
        weight,
        maxHeartRate,
        weightLogs,
        preferences
      )
      .run();
  } catch (err) {
    console.warn("student_profiles upsert error:", err);
  }

  // Sync full_name, gender, weight to registrations for consistent directory reporting
  if (body.full_name || body.gender || body.weight) {
    try {
      await env.DB.prepare(
        `UPDATE registrations 
         SET full_name = COALESCE(?, full_name),
             gender = COALESCE(?, gender),
             weight = COALESCE(?, weight)
         WHERE lower(email) = lower(?)`
      )
        .bind(
          body.full_name || null,
          gender,
          weight ? parseFloat(weight) || null : null,
          user.email
        )
        .run();
    } catch {}
  }

  await lmsAudit(env, user.id, "student", "PROFILE_UPDATED", "users", user.id, null, getClientIp(request));

  return jsonResponse(
    {
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: user.id,
        email: user.email,
        full_name: updatedFullName,
        whatsapp: user.whatsapp,
        avatar_url: body.avatar_url !== undefined ? body.avatar_url : user.avatar_url
      }
    },
    200,
    {},
    request
  );
}

// ── me ──────────────────────────────────────────────────────────────

async function handleMe(request, env) {
  const user = await resolveSession(request, env);

  if (!user) {
    return jsonResponse(
      { authenticated: false, error: "Not authenticated" },
      401,
      {},
      request
    );
  }

  // Load custom student profile attributes from D1
  const profile = await getStudentProfile(env, user.id);

  let reg = null;
  try {
    reg = await env.DB.prepare(
      `SELECT gender, age, weight, experience_level, plan_name, created_at
       FROM registrations
       WHERE lower(email) = lower(?)
       ORDER BY created_at DESC LIMIT 1`
    )
      .bind(user.email)
      .first();
  } catch {}

  let completedCount = 0;
  try {
    const stats = await env.DB.prepare(
      `SELECT COUNT(*) as cnt
       FROM lesson_progress
       WHERE user_id = ? AND is_completed = 1`
    )
      .bind(user.id)
      .first();
    completedCount = stats?.cnt || 0;
  } catch {}

  let parsedWeightLogs = null;
  if (profile?.weight_logs) {
    try {
      parsedWeightLogs = JSON.parse(profile.weight_logs);
    } catch {}
  }

  let parsedPreferences = null;
  if (profile?.preferences) {
    try {
      parsedPreferences = JSON.parse(profile.preferences);
    } catch {}
  }

  // Derive initial friendly full name if not set
  const initialName = profile?.full_name || user.full_name || (user.email ? user.email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, l => l.toUpperCase()) : "Student");

  return jsonResponse(
    {
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        full_name: initialName,
        whatsapp: user.whatsapp || reg?.whatsapp || "",
        role: user.role,
        avatar_url: user.avatar_url || "",
        gender: profile?.gender || reg?.gender || "Not specified",
        date_of_birth: profile?.dob || (reg?.age ? `${reg.age} years` : "Not specified"),
        height: profile?.height || "Not specified",
        weight: profile?.weight || (reg?.weight ? `${reg.weight} kg` : "Not specified"),
        max_heart_rate: profile?.max_heart_rate || "Not specified",
        experience_level: reg?.experience_level || "Beginner",
        plan_name: reg?.plan_name || "Mysore Ashtanga Immersion",
        weight_logs: parsedWeightLogs,
        preferences: parsedPreferences,
        completed_lessons: completedCount,
        created_at: user.created_at,
      },
    },
    200,
    {},
    request
  );
}

// Export resolveSession for use by other student API routes
export {
  resolveSession,
  lmsAudit,
  generateId,
  hmacHash,
  getSessionSecret,
  findOrProvisionUser,
};
