/**
 * Automated Verification Suite for 20-Point Security Checklist
 * Tasks Covered:
 * - Item 7: Sanitize user inputs
 * - Item 8: Protect against XSS
 * - Item 9: SQL Injection protection & 100% Parameterized queries
 * - Item 10: Check DB rules & schema constraints
 * - Item 13: Secure file uploads & magic byte verification
 */

import fs from 'fs';
import path from 'path';
import {
  escapeHtml,
  containsXss,
  sanitizeString,
  sanitizeBlogContent,
  validateRegistrationInput,
  detectMagicBytes,
  sanitizeFileName,
  validateAndDecodeUpload,
  validateColumnWhitelist,
  WHITELIST_REGISTRATIONS_COLUMNS,
  WHITELIST_COURSES_COLUMNS,
  WHITELIST_INVOICES_COLUMNS,
  WHITELIST_CLASSES_COLUMNS,
  WHITELIST_AUTOMATIONS_COLUMNS,
  WHITELIST_BLOG_POSTS_COLUMNS,
  MAX_FILE_SIZE_BYTES,
  MAX_BASE64_LENGTH,
} from '../functions/api/_utils.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${message}`);
  }
}

console.log("================================================================================");
console.log("RUNNING SECURITY AUDIT TEST SUITE: Items 7, 8, 9, 10, 13");
console.log("================================================================================\n");

// -----------------------------------------------------------------------------
// ITEM 7: SANITIZE USER INPUTS & SCHEMA VALIDATION
// -----------------------------------------------------------------------------
console.log("1. Testing Item 7: Input Sanitization & Strict Schema Validation...");

const validPayload = {
  fullName: "Bhuvan H L",
  email: "bhuvan@bhuvanmapswellness.com",
  whatsapp: "+919901874290",
  age: 29,
  weight: 68.5,
  gender: "Male",
  experienceLevel: "Intermediate",
  goal: "Improve thoracic mobility and breath control",
  planId: "3-month",
  planName: "3 MONTHS (50% OFF)",
  amount: "5000",
  currency: "INR",
  utrNumber: "411209384721"
};

const resValid = validateRegistrationInput(validPayload);
assert(resValid.valid === true, "Valid registration payload accepted without errors");
assert(resValid.sanitized.fullName === "Bhuvan H L", "Sanitized name matches input");
assert(resValid.sanitized.currency === "INR", "Sanitized currency matches input");

// Test malformed / oversized inputs
const malformedCases = [
  { data: { ...validPayload, fullName: "A" }, errDesc: "Reject name too short (<2 chars)" },
  { data: { ...validPayload, fullName: "X".repeat(101) }, errDesc: "Reject oversized name (>100 chars)" },
  { data: { ...validPayload, email: "invalid-email" }, errDesc: "Reject invalid email format" },
  { data: { ...validPayload, email: "a".repeat(250) + "@domain.com" }, errDesc: "Reject oversized email (>255 chars)" },
  { data: { ...validPayload, whatsapp: "123" }, errDesc: "Reject invalid phone number (<7 digits)" },
  { data: { ...validPayload, age: 5 }, errDesc: "Reject age under minimum (<10)" },
  { data: { ...validPayload, age: 150 }, errDesc: "Reject age over maximum (>120)" },
  { data: { ...validPayload, weight: 10 }, errDesc: "Reject weight under minimum (<20 kg)" },
  { data: { ...validPayload, weight: 400 }, errDesc: "Reject weight over maximum (>300 kg)" },
  { data: { ...validPayload, currency: "BITCOIN" }, errDesc: "Reject non-whitelisted currency" },
  { data: { ...validPayload, utrNumber: "4112; DROP TABLE users;--" }, errDesc: "Reject invalid UTR containing injection characters" },
];

for (const tc of malformedCases) {
  const res = validateRegistrationInput(tc.data);
  assert(res.valid === false, tc.errDesc);
}

// -----------------------------------------------------------------------------
// ITEM 8: XSS PROTECTION & HTML ESCAPING
// -----------------------------------------------------------------------------
console.log("\n2. Testing Item 8: XSS Prevention & HTML Escaping...");

const xssPayloads = [
  "<script>alert(1)</script>",
  '<img src=x onerror="alert(document.cookie)">',
  'javascript:alert("pwned")',
  '<svg onload=alert(1)>',
  '<body onload="alert(1)">',
  '<iframe src="javascript:alert(1)"></iframe>',
  '<a href="vbscript:msgbox(1)">Click</a>',
  'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==',
];

for (const payload of xssPayloads) {
  assert(containsXss(payload) === true, `Detected XSS payload: ${payload.slice(0, 35)}...`);
  const escaped = escapeHtml(payload);
  assert(!escaped.includes("<script") && !escaped.includes("<img") && !escaped.includes("<svg"), `Successfully HTML-escaped tags for: ${payload.slice(0, 30)}`);
}

// Test rejection of XSS in registration name & goal
const xssRegName = { ...validPayload, fullName: "<script>alert('pwn')</script>" };
assert(validateRegistrationInput(xssRegName).valid === false, "Registration strictly rejects script tags in full name");

const xssRegGoal = { ...validPayload, goal: '<img src="x" onerror="evil()">' };
assert(validateRegistrationInput(xssRegGoal).valid === false, "Registration strictly rejects event handlers in student goal");

// Test Blog Content Sanitization
const dirtyBlog = `
# Mysore Yoga Wisdom
<p>Authentic practice.</p>
<script>alert('malicious')</script>
<img src="photo.jpg" onerror="stealCookies()">
<a href="javascript:doEvil()">Click here</a>
`;
const cleanBlog = sanitizeBlogContent(dirtyBlog);
assert(!cleanBlog.includes("<script"), "sanitizeBlogContent strips <script> tags");
assert(!cleanBlog.includes("onerror="), "sanitizeBlogContent neutralizes inline event handlers");
assert(!cleanBlog.includes("javascript:"), "sanitizeBlogContent neutralizes javascript: URIs");

// -----------------------------------------------------------------------------
// ITEM 9: SQL INJECTION PROTECTION & PARAMETERIZED QUERIES AUDIT
// -----------------------------------------------------------------------------
console.log("\n3. Testing Item 9: SQL Injection Protection & Query Audit...");

// Dynamic update column whitelists
assert(WHITELIST_REGISTRATIONS_COLUMNS.has("full_name"), "Registrations whitelist contains full_name");
assert(WHITELIST_REGISTRATIONS_COLUMNS.has("status"), "Registrations whitelist contains status");
assert(!WHITELIST_REGISTRATIONS_COLUMNS.has("password_hash"), "Registrations whitelist does not contain password_hash");

// Whitelist validation test
try {
  validateColumnWhitelist(["full_name", "status", "utr_number"], WHITELIST_REGISTRATIONS_COLUMNS);
  assert(true, "Allowed columns successfully pass whitelist check");
} catch (e) {
  assert(false, "Allowed columns failed whitelist check: " + e.message);
}

try {
  validateColumnWhitelist(["full_name", "status; DROP TABLE registrations;--"], WHITELIST_REGISTRATIONS_COLUMNS);
  assert(false, "Injected column was not rejected by whitelist!");
} catch (e) {
  assert(true, "Malicious column injection rejected by validateColumnWhitelist");
}

// Codebase-wide AST / regex audit of all SQL queries in functions/
function walkDir(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(walkDir(fullPath));
    } else if (file.endsWith(".js")) {
      results.push(fullPath);
    }
  }
  return results;
}

const jsFiles = walkDir("functions");
let rawConcatenationViolations = 0;

for (const file of jsFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const matches = content.match(/\.prepare\s*\(([\s\S]*?)\)/g) || [];
  for (const m of matches) {
    const inner = m.replace(/\.prepare\s*\(/, '').slice(0, -1).trim();
    // Check if there is JavaScript string concatenation (e.g. "..." + variable or variable + "...")
    // Exclude SQL arithmetic inside string quotes like "count = count + 1"
    const hasJsConcat = /["'`]\s*\+\s*[a-zA-Z_$]/.test(inner) || /[a-zA-Z0-9_$]\s*\+\s*["'`]/.test(inner);
    if (hasJsConcat) {
      rawConcatenationViolations++;
      console.error(`Suspicious JS string concatenation in ${file}: ${inner.slice(0, 80)}`);
    }
  }
}
assert(rawConcatenationViolations === 0, "Audit verified zero raw SQL string concatenation in db.prepare across functions/");

// -----------------------------------------------------------------------------
// ITEM 10: CHECK DB RULES & SCHEMA CONSTRAINTS AUDIT
// -----------------------------------------------------------------------------
console.log("\n4. Testing Item 10: Database Rules & Schema Constraints...");

const schemaV5Content = fs.readFileSync("schema_v5_security.sql", 'utf8');
assert(schemaV5Content.includes("PRAGMA foreign_keys = ON;"), "Schema v5 enforces foreign key constraints");
assert(schemaV5Content.includes("CHECK(age BETWEEN 10 AND 120)"), "Schema v5 enforces age range check constraint");
assert(schemaV5Content.includes("CHECK(weight BETWEEN 20.0 AND 300.0)"), "Schema v5 enforces weight range check constraint");
assert(schemaV5Content.includes("CHECK(gender IN ('Male', 'Female', 'Other', 'Prefer not to say'))"), "Schema v5 enforces gender enum check constraint");
assert(schemaV5Content.includes("CHECK(currency IN ('INR', 'USD', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'SGD'))"), "Schema v5 enforces currency enum check constraint");
assert(schemaV5Content.includes("CHECK(length(full_name) BETWEEN 2 AND 100)"), "Schema v5 enforces student name length check");
assert(schemaV5Content.includes("CHECK(length(email) BETWEEN 5 AND 255)"), "Schema v5 enforces email length check");
assert(schemaV5Content.includes("ON DELETE CASCADE"), "Schema v5 contains ON DELETE CASCADE foreign key clauses");
assert(schemaV5Content.includes("CREATE INDEX IF NOT EXISTS idx_registrations_plan_status"), "Schema v5 defines compound index for plan + status");
assert(schemaV5Content.includes("CREATE INDEX IF NOT EXISTS idx_registrations_created_at"), "Schema v5 defines index on created_at DESC");

// -----------------------------------------------------------------------------
// ITEM 13: SECURE FILE UPLOADS & MAGIC BYTES VERIFICATION
// -----------------------------------------------------------------------------
console.log("\n5. Testing Item 13: Secure File Uploads, Magic Bytes & Path Traversal...");

// Test Magic Bytes Detection
const validJpeg = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01]);
const validPng = new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D]);
const validWebp = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, // RIFF
  0x24, 0x00, 0x00, 0x00, // file size
  0x57, 0x45, 0x42, 0x50  // WEBP
]);

assert(detectMagicBytes(validJpeg)?.mime === "image/jpeg", "Correctly identified JPEG magic bytes");
assert(detectMagicBytes(validPng)?.mime === "image/png", "Correctly identified PNG magic bytes");
assert(detectMagicBytes(validWebp)?.mime === "image/webp", "Correctly identified WebP magic bytes");

// Disguised Executable / Script
const disguisedExe = new Uint8Array([0x4D, 0x5A, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00]); // Windows EXE MZ
const disguisedHtml = new Uint8Array(Buffer.from("<html><script>alert(1)</script></html>"));
const disguisedPhp = new Uint8Array(Buffer.from("<?php echo shell_exec($_GET['cmd']); ?>"));

assert(detectMagicBytes(disguisedExe) === null, "Rejected disguised Windows PE / EXE executable");
assert(detectMagicBytes(disguisedHtml) === null, "Rejected disguised HTML file");
assert(detectMagicBytes(disguisedPhp) === null, "Rejected disguised PHP web shell");

// Test Base64 Upload Validation & Decoding
function uint8ToBase64(u8) {
  return Buffer.from(u8).toString('base64');
}

const validJpegBase64 = "data:image/jpeg;base64," + uint8ToBase64(validJpeg);
const uploadRes = validateAndDecodeUpload(validJpegBase64, "my_payment_proof.jpg", "reg_12345");
assert(uploadRes.valid === true, "Valid JPEG base64 upload decoded successfully");
assert(uploadRes.mimeType === "image/jpeg", "Verified MIME type is image/jpeg");
assert(uploadRes.extension === "jpg", "Enforced extension is jpg");
assert(uploadRes.r2Key.startsWith("payments/reg_12345_"), "Storage key is correctly scoped under payments/");

// Directory Traversal Prevention
const traversalFileName = "../../../../../etc/passwd.php";
const sanitizedName = sanitizeFileName(traversalFileName, "proof", "jpg");
assert(!sanitizedName.includes(".."), "Directory traversal ../ stripped from filename");
assert(!sanitizedName.includes("/"), "Forward slashes stripped from filename");
assert(!sanitizedName.includes("\\"), "Backslashes stripped from filename");
assert(sanitizedName.endsWith(".jpg"), "Verified extension enforced regardless of user input");

const uploadTraversal = validateAndDecodeUpload(validJpegBase64, "../../../var/www/shell.php", "reg_999");
assert(!uploadTraversal.r2Key.includes(".."), "Storage key has zero path traversal sequences");
assert(uploadTraversal.r2Key.endsWith(".jpg"), "Storage key enforces verified extension derived from magic bytes");

// Oversized File Prevention
const oversizeBase64 = "A".repeat(MAX_BASE64_LENGTH + 100);
const uploadOversize = validateAndDecodeUpload(oversizeBase64, "huge.jpg", "reg_oversize");
assert(uploadOversize.valid === false, "Oversized file rejected before memory decode");
assert(uploadOversize.error.includes("exceeds maximum allowed size"), "Appropriate error message for oversized upload");

// Disguised Script Upload Rejection
const scriptBase64 = "data:image/jpeg;base64," + uint8ToBase64(disguisedPhp);
const uploadScript = validateAndDecodeUpload(scriptBase64, "receipt.jpg", "reg_fake");
assert(uploadScript.valid === false, "Disguised PHP file with .jpg extension rejected by magic bytes");
assert(uploadScript.error.includes("Only genuine JPEG, PNG, or WebP"), "Appropriate security error for disguised file signature");

// -----------------------------------------------------------------------------
// SUMMARY
// -----------------------------------------------------------------------------
console.log("\n================================================================================");
console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
console.log("================================================================================");

if (failed > 0) {
  process.exit(1);
}
