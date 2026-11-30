/**
 * Cloudflare Pages Functions Middleware: Global API Security Guard
 * Enforces across ALL /api/* routes:
 * - Dynamic Strict CORS without wildcard *
 * - CSRF verification on all state-changing requests (POST, PUT, PATCH, DELETE)
 * - Anti-MIME sniffing and frame-busting security headers
 */

import {
  handleOptions,
  verifyCsrf,
  getCorsHeaders,
  jsonResponse,
} from "./_utils.js";

export async function onRequest(context) {
  const { request, next } = context;
  const method = request.method?.toUpperCase();

  // 1. Handle CORS preflight globally
  if (method === "OPTIONS") {
    return handleOptions(request);
  }

  // 2. Global CSRF Verification on state-changing requests
  const csrf = verifyCsrf(request);
  if (!csrf.valid) {
    return jsonResponse(
      {
        success: false,
        error: csrf.error,
        code: "CSRF_BLOCKED",
      },
      csrf.status || 403,
      {},
      request
    );
  }

  // 3. Process downstream API endpoint
  const response = await next();

  // 4. Inject standard security headers & strict CORS
  const headers = new Headers(response.headers);
  const corsHeaders = getCorsHeaders(request);

  for (const [headerKey, headerVal] of Object.entries(corsHeaders)) {
    headers.set(headerKey, headerVal);
  }

  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
