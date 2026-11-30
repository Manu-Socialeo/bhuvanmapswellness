/**
 * Cloudflare Pages Functions Middleware: Admin Security Guard
 * Enforces:
 * - Cryptographic Authentication for all /api/admin/* endpoints
 * - Role-Based Access Control (RBAC) & Privilege Separation (superadmin vs admin vs staff)
 * - CSRF verification on state-changing requests (POST, PUT, PATCH, DELETE)
 * - IP-based sliding-window rate limiting on admin operations
 * - Exact-origin CORS enforcement (no wildcard *)
 * - Anti-caching headers on all sensitive administrative data
 */

import {
  jsonResponse,
  handleOptions,
  verifyJwt,
  verifyCsrf,
  parseCookies,
  checkRateLimit,
  rateLimitResponse,
  getCorsHeaders,
  hasRole,
  ROLES,
  getJwtSecret,
} from "../_utils.js";

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method?.toUpperCase();

  // 1. CORS Preflight
  if (method === "OPTIONS") {
    return handleOptions(request);
  }

  // 2. Allow /api/admin/login to handle initial authentication & session checking
  if (path === "/api/admin/login" || path === "/api/admin/login/") {
    const response = await next();
    return applySecurityHeaders(response, request);
  }

  // 3. CSRF Verification for state-changing methods
  const csrf = verifyCsrf(request);
  if (!csrf.valid) {
    return jsonResponse(
      { success: false, error: csrf.error, code: "CSRF_FORBIDDEN" },
      csrf.status || 403,
      {},
      request
    );
  }

  // 4. Rate Limiting for Admin Endpoints (120 requests / min per IP)
  const rateLimit = checkRateLimit(request, env, {
    keyPrefix: "admin_api",
    limit: 120,
    windowSeconds: 60,
  });

  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, request);
  }

  // 5. Extract Authentication Token (Bearer Header or HttpOnly Cookie)
  const authHeader = request.headers.get("Authorization") || request.headers.get("authorization") || "";
  let token = authHeader.replace(/^Bearer\s+/i, "").trim();

  if (!token) {
    const cookies = parseCookies(request);
    token = cookies["admin_token"] || "";
  }

  if (!token) {
    return jsonResponse(
      {
        success: false,
        error: "Unauthorized: Missing authentication token. Please log in.",
        code: "AUTH_REQUIRED",
      },
      401,
      {},
      request
    );
  }

  // 6. Cryptographically Verify Token Signature and Expiration
  const jwtSecret = getJwtSecret(env);
  const verification = await verifyJwt(token, jwtSecret);

  if (!verification.valid) {
    return jsonResponse(
      {
        success: false,
        error: `Unauthorized: ${verification.error}`,
        code: verification.expired ? "TOKEN_EXPIRED" : "INVALID_TOKEN",
      },
      401,
      {},
      request
    );
  }

  const user = verification.payload;
  context.data = context.data || {};
  context.data.user = user;
  context.data.token = token;

  // 7. Role-Based Permissions & Privilege Separation (Item 6)
  // Superadmin privileges required for altering core studio settings and financial credentials
  if (path.startsWith("/api/admin/settings") && ["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    if (!hasRole(user.role, ROLES.SUPERADMIN)) {
      return jsonResponse(
        {
          success: false,
          error: "Forbidden: Superadmin privileges required to modify studio settings or payment gateways.",
          code: "INSUFFICIENT_PRIVILEGES",
        },
        403,
        {},
        request
      );
    }
  }

  // Admin privileges required for deleting students, courses, or invoices
  if (method === "DELETE") {
    if (!hasRole(user.role, ROLES.ADMIN)) {
      return jsonResponse(
        {
          success: false,
          error: "Forbidden: Admin privileges required to delete records.",
          code: "DELETE_FORBIDDEN",
        },
        403,
        {},
        request
      );
    }
  }

  // 8. Execute downstream handler
  const response = await next();
  return applySecurityHeaders(response, request);
}

function applySecurityHeaders(response, request) {
  const headers = new Headers(response.headers);
  const corsHeaders = getCorsHeaders(request);

  for (const [key, value] of Object.entries(corsHeaders)) {
    headers.set(key, value);
  }

  headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("X-XSS-Protection", "1; mode=block");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
