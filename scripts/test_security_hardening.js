/**
 * Comprehensive Automated Verification Suite for Production Security Hardening
 * Tests Items 4, 5, 6, 11, 14, 15, and 18:
 * - Item 4: Admin Route Protection (401/403 rejection)
 * - Item 5: Strengthen Authentication (HMAC JWT, timingSafeEqual, no weak fallback)
 * - Item 6: Role Permissions & Privilege Escalation
 * - Item 11: Sliding-Window IP Rate Limiting (headers, 429, Retry-After)
 * - Item 14: CSRF Protection (Origin / Referer / SameSite)
 * - Item 15: Exact CORS Settings (No wildcard *)
 * - Item 18: Secure Cookies (HttpOnly; Secure; SameSite=Strict; Path=/)
 */

import {
  isAllowedOrigin,
  getCorsHeaders,
  jsonResponse,
  timingSafeEqual,
  sha256,
  signJwt,
  verifyJwt,
  parseCookies,
  createAuthCookie,
  createClearAuthCookie,
  verifyCsrf,
  hasRole,
  canManageRole,
  ROLES,
  checkRateLimit,
  rateLimitResponse,
  getJwtSecret,
} from "../functions/api/_utils.js";

import { onRequest as adminMiddleware } from "../functions/api/admin/_middleware.js";
import { onRequestPost as loginPost, onRequestGet as loginGet } from "../functions/api/admin/login.js";
import { onRequestPost as registerPost } from "../functions/api/register.js";
import { onRequestPost as chatPost } from "../functions/api/ai/chat.js";

let passedCount = 0;
let failedCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passedCount++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failedCount++;
  }
}

async function runTestSuite() {
  console.log("=====================================================================");
  console.log("RUNNING SECURITY HARDENING VERIFICATION TEST SUITE");
  console.log("=====================================================================\n");

  // =========================================================================
  // TEST GROUP 1: ITEM 15 - CORS SETTINGS (No wildcard * on sensitive routes)
  // =========================================================================
  console.log("--- TEST GROUP 1: CORS Configuration (Item 15) ---");
  {
    // Allowed origins
    assert(isAllowedOrigin("https://www.bhuvanmapswellness.com"), "Allows primary canonical origin");
    assert(isAllowedOrigin("https://bhuvanmapswellness.com"), "Allows root apex domain");
    assert(isAllowedOrigin("https://preview-123.pages.dev"), "Allows Cloudflare Pages dev domain");
    assert(isAllowedOrigin("http://localhost:3000"), "Allows local development port 3000");
    assert(isAllowedOrigin("http://127.0.0.1:8787"), "Allows local wrangler dev port 8787");

    // Blocked origins
    assert(!isAllowedOrigin("https://evil-hacker.com"), "Blocks arbitrary malicious domain");
    assert(!isAllowedOrigin("https://bhuvanmapswellness.com.attacker.com"), "Blocks sub-domain spoofing");
    assert(!isAllowedOrigin(""), "Rejects empty origin");

    // Headers check
    const mockReqCanonical = new Request("https://www.bhuvanmapswellness.com/api/admin/overview", {
      headers: { "Origin": "https://www.bhuvanmapswellness.com" }
    });
    const headersCanonical = getCorsHeaders(mockReqCanonical);
    assert(headersCanonical["Access-Control-Allow-Origin"] === "https://www.bhuvanmapswellness.com", "Exact origin reflected for allowed origin");
    assert(headersCanonical["Access-Control-Allow-Credentials"] === "true", "Credentials allowed for authenticated state");
    assert(headersCanonical["Access-Control-Allow-Origin"] !== "*", "Never emits wildcard *");

    const mockReqUntrusted = new Request("https://www.bhuvanmapswellness.com/api/admin/overview", {
      headers: { "Origin": "https://attacker-phishing.org" }
    });
    const headersUntrusted = getCorsHeaders(mockReqUntrusted);
    assert(headersUntrusted["Access-Control-Allow-Origin"] === "https://www.bhuvanmapswellness.com", "Untrusted origin defaults to canonical domain, never reflecting attacker");
  }

  // =========================================================================
  // TEST GROUP 2: ITEM 18 - SECURE COOKIES
  // =========================================================================
  console.log("\n--- TEST GROUP 2: Secure Cookies (Item 18) ---");
  {
    const cookie = createAuthCookie("jwt_test_token_sample", 86400);
    assert(cookie.includes("HttpOnly"), "Enforces HttpOnly flag");
    assert(cookie.includes("Secure"), "Enforces Secure flag");
    assert(cookie.includes("SameSite=Strict"), "Enforces SameSite=Strict flag");
    assert(cookie.includes("Path=/"), "Enforces Path=/");
    assert(cookie.includes("Max-Age=86400"), "Enforces 24-hour Max-Age");

    const clearCookie = createClearAuthCookie();
    assert(clearCookie.includes("Max-Age=0"), "Clear cookie sets Max-Age=0");
    assert(clearCookie.includes("SameSite=Strict"), "Clear cookie maintains SameSite=Strict");

    const mockReqWithCookie = new Request("https://www.bhuvanmapswellness.com/api/admin/login", {
      headers: { "Cookie": "session_id=123; admin_token=sample_jwt_token_456; theme=dark" }
    });
    const parsed = parseCookies(mockReqWithCookie);
    assert(parsed.admin_token === "sample_jwt_token_456", "Parses admin_token cookie correctly");
    assert(parsed.theme === "dark", "Parses secondary cookies correctly");
  }

  // =========================================================================
  // TEST GROUP 3: ITEM 14 - CSRF PROTECTION
  // =========================================================================
  console.log("\n--- TEST GROUP 3: CSRF Protection (Item 14) ---");
  {
    // Safe method GET passes
    const getReq = new Request("https://www.bhuvanmapswellness.com/api/blogs", { method: "GET" });
    assert(verifyCsrf(getReq).valid === true, "GET requests are immune to CSRF checks");

    // POST with Sec-Fetch-Site: cross-site rejected
    const crossSiteReq = new Request("https://www.bhuvanmapswellness.com/api/register", {
      method: "POST",
      headers: { "Sec-Fetch-Site": "cross-site", "Origin": "https://evil.com" }
    });
    const crossSiteRes = verifyCsrf(crossSiteReq);
    assert(crossSiteRes.valid === false && crossSiteRes.status === 403, "Sec-Fetch-Site cross-site is rejected with 403");

    // POST with malicious Origin rejected
    const badOriginReq = new Request("https://www.bhuvanmapswellness.com/api/register", {
      method: "POST",
      headers: { "Origin": "https://evil-phishing.com" }
    });
    const badOriginRes = verifyCsrf(badOriginReq);
    assert(badOriginRes.valid === false && badOriginRes.status === 403, "Untrusted Origin rejected with 403");

    // POST with valid Origin passes
    const goodOriginReq = new Request("https://www.bhuvanmapswellness.com/api/register", {
      method: "POST",
      headers: { "Origin": "https://www.bhuvanmapswellness.com" }
    });
    assert(verifyCsrf(goodOriginReq).valid === true, "Valid canonical Origin passes CSRF");

    // POST with valid Referer passes
    const goodRefererReq = new Request("https://www.bhuvanmapswellness.com/api/register", {
      method: "POST",
      headers: { "Referer": "https://www.bhuvanmapswellness.com/classes/" }
    });
    assert(verifyCsrf(goodRefererReq).valid === true, "Valid canonical Referer passes CSRF");

    // POST with malicious Referer rejected
    const badRefererReq = new Request("https://www.bhuvanmapswellness.com/api/register", {
      method: "POST",
      headers: { "Referer": "https://evil-site.com/exploit" }
    });
    assert(verifyCsrf(badRefererReq).valid === false, "Malicious Referer rejected with 403");

    // POST with custom AJAX header passes
    const customHeaderReq = new Request("https://www.bhuvanmapswellness.com/api/register", {
      method: "POST",
      headers: { "X-Requested-With": "XMLHttpRequest" }
    });
    assert(verifyCsrf(customHeaderReq).valid === true, "X-Requested-With programmatic header passes");
  }

  // =========================================================================
  // TEST GROUP 4: ITEM 5 - AUTHENTICATION & TIMING ATTACK RESISTANCE
  // =========================================================================
  console.log("\n--- TEST GROUP 4: Strengthen Authentication & Timing Attack Resistance (Item 5) ---");
  {
    // timingSafeEqual tests
    assert(timingSafeEqual("bhuvan@yoga2026", "bhuvan@yoga2026") === true, "timingSafeEqual matches identical strings");
    assert(timingSafeEqual("bhuvan@yoga2026", "bhuvan@yoga2027") === false, "timingSafeEqual rejects differing character");
    assert(timingSafeEqual("short", "much_longer_string") === false, "timingSafeEqual safely rejects differing lengths without early return leak");

    // Cryptographic JWT token generation and verification
    const secret = "test_super_secret_jwt_key_2026";
    const payload = {
      uid: "usr_test_01",
      email: "admin@bhuvanwellness.com",
      role: "superadmin",
      exp: Math.floor(Date.now() / 1000) + 3600
    };

    const token = await signJwt(payload, secret);
    assert(typeof token === "string" && token.split(".").length === 3, "Generates standard 3-part JWT");

    const verified = await verifyJwt(token, secret);
    assert(verified.valid === true, "Verifies authentic signature successfully");
    assert(verified.payload.email === "admin@bhuvanwellness.com", "Preserves token claims accurately");

    // Forged token signature test
    const [h, p, s] = token.split(".");
    const tamperedPayload = btoa(JSON.stringify({ ...payload, role: "superadmin", uid: "hacker" })).replace(/=/g, "");
    const forgedToken = `${h}.${tamperedPayload}.${s}`;
    const forgedRes = await verifyJwt(forgedToken, secret);
    assert(forgedRes.valid === false, "Rejects forged token with modified payload");

    // Wrong secret test
    const wrongSecretRes = await verifyJwt(token, "wrong_secret_key");
    assert(wrongSecretRes.valid === false, "Rejects token signed with different secret key");

    // Expired token test
    const expiredPayload = { ...payload, exp: Math.floor(Date.now() / 1000) - 10 };
    const expiredToken = await signJwt(expiredPayload, secret);
    const expiredRes = await verifyJwt(expiredToken, secret);
    assert(expiredRes.valid === false && expiredRes.expired === true, "Rejects expired token");

    // Admin login POST authentication test
    const mockEnv = {};
    const validLoginReq = new Request("https://www.bhuvanmapswellness.com/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Origin": "https://www.bhuvanmapswellness.com"
      },
      body: JSON.stringify({ email: "admin@bhuvanwellness.com", password: "Bhuvanmaps@wellness" })
    });

    const loginRes = await loginPost({ request: validLoginReq, env: mockEnv });
    assert(loginRes.status === 200, "Valid superadmin login succeeds with 200");
    const loginData = await loginRes.json();
    assert(loginData.success === true && loginData.token, "Login response returns valid session token");
    assert(loginRes.headers.get("Set-Cookie")?.includes("admin_token="), "Login response sets HttpOnly secure cookie");

    // Reject weak password admin123
    const weakLoginReq = new Request("https://www.bhuvanmapswellness.com/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Origin": "https://www.bhuvanmapswellness.com"
      },
      body: JSON.stringify({ email: "admin@bhuvanwellness.com", password: "admin123" })
    });
    const weakRes = await loginPost({ request: weakLoginReq, env: mockEnv });
    assert(weakRes.status === 401, "Rejects legacy weak password 'admin123'");

    // Reject wrong password
    const wrongLoginReq = new Request("https://www.bhuvanmapswellness.com/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Origin": "https://www.bhuvanmapswellness.com"
      },
      body: JSON.stringify({ email: "admin@bhuvanwellness.com", password: "incorrect_password" })
    });
    const wrongRes = await loginPost({ request: wrongLoginReq, env: mockEnv });
    assert(wrongRes.status === 401, "Rejects incorrect password with 401");

    // GET /api/admin/login token verification test
    const getVerifyReq = new Request("https://www.bhuvanmapswellness.com/api/admin/login", {
      method: "GET",
      headers: { "Authorization": `Bearer ${loginData.token}` }
    });
    const getVerifyRes = await loginGet({ request: getVerifyReq, env: mockEnv });
    assert(getVerifyRes.status === 200, "GET /api/admin/login verifies valid Bearer token");
    const getVerifyData = await getVerifyRes.json();
    assert(getVerifyData.authenticated === true, "Returns authenticated: true");

    // GET /api/admin/login with cookie
    const getCookieReq = new Request("https://www.bhuvanmapswellness.com/api/admin/login", {
      method: "GET",
      headers: { "Cookie": `admin_token=${loginData.token}` }
    });
    const getCookieRes = await loginGet({ request: getCookieReq, env: mockEnv });
    assert(getCookieRes.status === 200, "GET /api/admin/login verifies valid HttpOnly cookie");

    // GET /api/admin/login without token
    const getNoTokenReq = new Request("https://www.bhuvanmapswellness.com/api/admin/login", { method: "GET" });
    const getNoTokenRes = await loginGet({ request: getNoTokenReq, env: mockEnv });
    assert(getNoTokenRes.status === 401, "GET /api/admin/login rejects unauthenticated request with 401");
  }

  // =========================================================================
  // TEST GROUP 5: ITEM 6 - ROLE PERMISSIONS & PRIVILEGE ESCALATION
  // =========================================================================
  console.log("\n--- TEST GROUP 5: Role-Based Access Control & Privilege Escalation (Item 6) ---");
  {
    assert(hasRole("superadmin", ROLES.SUPERADMIN) === true, "superadmin has superadmin privileges");
    assert(hasRole("superadmin", ROLES.ADMIN) === true, "superadmin has admin privileges");
    assert(hasRole("admin", ROLES.SUPERADMIN) === false, "admin lacks superadmin privileges");
    assert(hasRole("admin", ROLES.ADMIN) === true, "admin has admin privileges");
    assert(hasRole("staff", ROLES.ADMIN) === false, "staff lacks admin privileges");
    assert(hasRole("staff", ROLES.STAFF) === true, "staff has staff privileges");

    // Privilege escalation prevention
    assert(canManageRole("admin", ROLES.SUPERADMIN) === false, "Admin cannot grant or modify superadmin role");
    assert(canManageRole("staff", ROLES.ADMIN) === false, "Staff cannot grant admin role");
    assert(canManageRole("superadmin", ROLES.ADMIN) === true, "Superadmin can manage admin role");
  }

  // =========================================================================
  // TEST GROUP 6: ITEM 4 - PROTECT ADMIN ROUTES (401/403 Rejection)
  // =========================================================================
  console.log("\n--- TEST GROUP 6: Admin Route Protection Middleware (Item 4) ---");
  {
    const mockEnv = {};

    // 1. Unauthenticated request to /api/admin/overview
    const unauthReq = new Request("https://www.bhuvanmapswellness.com/api/admin/overview", {
      method: "GET",
      headers: { "Origin": "https://www.bhuvanmapswellness.com" }
    });
    let nextCalled = false;
    const unauthRes = await adminMiddleware({
      request: unauthReq,
      env: mockEnv,
      next: async () => { nextCalled = true; return new Response("{}"); }
    });
    assert(unauthRes.status === 401, "Rejects unauthenticated request to /api/admin/overview with 401");
    assert(!nextCalled, "Downstream handler is never executed for unauthenticated request");

    // 2. Request with forged token
    const forgedReq = new Request("https://www.bhuvanmapswellness.com/api/admin/students", {
      method: "GET",
      headers: { "Authorization": "Bearer forged.invalid.token" }
    });
    const forgedRes = await adminMiddleware({
      request: forgedReq,
      env: mockEnv,
      next: async () => { return new Response("{}"); }
    });
    assert(forgedRes.status === 401, "Rejects forged token with 401");

    // 3. Request with valid superadmin token
    const validSuperadminToken = await signJwt({
      uid: "admin_01",
      email: "admin@bhuvanwellness.com",
      role: "superadmin",
      exp: Math.floor(Date.now() / 1000) + 3600
    }, getJwtSecret(mockEnv));

    nextCalled = false;
    const authReq = new Request("https://www.bhuvanmapswellness.com/api/admin/overview", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${validSuperadminToken}`,
        "Origin": "https://www.bhuvanmapswellness.com"
      }
    });
    const authRes = await adminMiddleware({
      request: authReq,
      env: mockEnv,
      next: async () => { nextCalled = true; return new Response(JSON.stringify({ success: true, data: "live" }), { headers: { "Content-Type": "application/json" } }); }
    });
    assert(authRes.status === 200 && nextCalled, "Permits authenticated superadmin request to proceed");
    assert(authRes.headers.get("Cache-Control")?.includes("no-store"), "Enforces anti-caching no-store on admin data");

    // 4. Role permission enforcement: staff trying to update settings
    const validStaffToken = await signJwt({
      uid: "staff_01",
      email: "staff@bhuvanwellness.com",
      role: "staff",
      exp: Math.floor(Date.now() / 1000) + 3600
    }, getJwtSecret(mockEnv));

    const staffSettingsReq = new Request("https://www.bhuvanmapswellness.com/api/admin/settings", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${validStaffToken}`,
        "Origin": "https://www.bhuvanmapswellness.com",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ key: "payment", value: { hacked: true } })
    });
    const staffSettingsRes = await adminMiddleware({
      request: staffSettingsReq,
      env: mockEnv,
      next: async () => new Response("{}")
    });
    assert(staffSettingsRes.status === 403, "Rejects non-superadmin modifying sensitive settings with 403 Forbidden");

    // 5. Role permission enforcement: staff trying to DELETE student records
    const staffDeleteReq = new Request("https://www.bhuvanmapswellness.com/api/admin/students?id=123", {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${validStaffToken}`,
        "Origin": "https://www.bhuvanmapswellness.com"
      }
    });
    const staffDeleteRes = await adminMiddleware({
      request: staffDeleteReq,
      env: mockEnv,
      next: async () => new Response("{}")
    });
    assert(staffDeleteRes.status === 403, "Rejects staff attempting to delete student records with 403 Forbidden");
  }

  // =========================================================================
  // TEST GROUP 7: ITEM 11 - SLIDING-WINDOW RATE LIMITING
  // =========================================================================
  console.log("\n--- TEST GROUP 7: Rate Limiting on Public Endpoints (Item 11) ---");
  {
    const mockEnv = {};
    const testIp = "192.168.1.100";

    // 1. Admin login rate limiting (limit 5)
    for (let i = 1; i <= 5; i++) {
      const rl = checkRateLimit(
        new Request("https://www.bhuvanmapswellness.com/api/admin/login", {
          headers: { "CF-Connecting-IP": testIp }
        }),
        mockEnv,
        { keyPrefix: "test_login", limit: 5, windowSeconds: 60 }
      );
      assert(rl.allowed === true, `Login attempt ${i}/5 is allowed`);
      assert(rl.remaining === 5 - i, `Login remaining is ${5 - i}`);
    }

    // 6th attempt should be blocked
    const blockedRl = checkRateLimit(
      new Request("https://www.bhuvanmapswellness.com/api/admin/login", {
        headers: { "CF-Connecting-IP": testIp }
      }),
      mockEnv,
      { keyPrefix: "test_login", limit: 5, windowSeconds: 60 }
    );
    assert(blockedRl.allowed === false, "6th login attempt from same IP is rate-limited (blocked)");
    assert(blockedRl.remaining === 0, "Remaining count is 0");

    // Check rate limit response formatting
    const rlResponse = rateLimitResponse(blockedRl);
    assert(rlResponse.status === 429, "Returns HTTP 429 Too Many Requests");
    assert(rlResponse.headers.get("Retry-After") !== null, "Provides Retry-After header");
    assert(rlResponse.headers.get("RateLimit-Limit") === "5", "Provides RateLimit-Limit header");
    assert(rlResponse.headers.get("RateLimit-Remaining") === "0", "Provides RateLimit-Remaining: 0");

    // 2. Test Rate Limiting on /api/register
    const regIp = "10.0.0.50";
    for (let i = 1; i <= 10; i++) {
      const regReq = new Request("https://www.bhuvanmapswellness.com/api/register", {
        method: "POST",
        headers: {
          "CF-Connecting-IP": regIp,
          "Origin": "https://www.bhuvanmapswellness.com",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ fullName: `Student ${i}`, email: `student${i}@test.com`, whatsapp: "+919901874290", planId: "1-month" })
      });
      const res = await registerPost({ request: regReq, env: mockEnv });
      assert(res.status === 200 || res.status === 201, `Registration request ${i}/10 succeeds`);
    }

    // 11th registration request should be 429
    const regReqBlocked = new Request("https://www.bhuvanmapswellness.com/api/register", {
      method: "POST",
      headers: {
        "CF-Connecting-IP": regIp,
        "Origin": "https://www.bhuvanmapswellness.com",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ fullName: "Spam Bot", email: "spambot@test.com", whatsapp: "+919901874290" })
    });
    const regBlockedRes = await registerPost({ request: regReqBlocked, env: mockEnv });
    assert(regBlockedRes.status === 429, "11th registration from same IP is blocked with 429 Too Many Requests");

    // 3. Test Rate Limiting on /api/ai/chat
    const chatIp = "172.16.0.22";
    for (let i = 1; i <= 20; i++) {
      const chatReq = new Request("https://www.bhuvanmapswellness.com/api/ai/chat", {
        method: "POST",
        headers: {
          "CF-Connecting-IP": chatIp,
          "Origin": "https://www.bhuvanmapswellness.com",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ question: `What is asana ${i}?` })
      });
      const res = await chatPost({ request: chatReq, env: mockEnv });
      assert(res.status === 200, `AI Chat query ${i}/20 succeeds`);
    }

    // 21st chat query should be 429
    const chatReqBlocked = new Request("https://www.bhuvanmapswellness.com/api/ai/chat", {
      method: "POST",
      headers: {
        "CF-Connecting-IP": chatIp,
        "Origin": "https://www.bhuvanmapswellness.com",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ question: "Spam flooding AI engine" })
    });
    const chatBlockedRes = await chatPost({ request: chatReqBlocked, env: mockEnv });
    assert(chatBlockedRes.status === 429, "21st AI Chat request from same IP is blocked with 429 Too Many Requests");
  }

  // =========================================================================
  // SUMMARY
  // =========================================================================
  console.log("\n=====================================================================");
  console.log(`TEST RESULTS: ${passedCount} PASSED, ${failedCount} FAILED`);
  console.log("=====================================================================");

  if (failedCount > 0) {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error("Test execution fatal error:", err);
  process.exit(1);
});
