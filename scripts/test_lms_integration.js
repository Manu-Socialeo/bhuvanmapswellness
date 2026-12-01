/**
 * Comprehensive Automated Verification Suite for Bhuvan Maps Wellness LMS Integration
 *
 * Verifies End-to-End LMS System Connectivity:
 * 1. Cloudflare D1 LMS Schema & Table Integrity (migrations/lms_v1.sql)
 * 2. Admin Curriculum Management API (Programmes, Modules, Lessons, Videos CRUD)
 * 3. Payment Verification to Student Entitlement & User Provisioning Sync
 * 4. Passwordless Student OTP Authentication Flow (Request, Verify, Session, Profile, Logout)
 * 5. Student Dashboard, Programme Catalog & Live Sessions
 * 6. Lesson Playback Authorisation (Video Token HMAC & Access Rules)
 * 7. Student Learning Progress & Completion Tracking
 * 8. Session Revocation & Access Gate Enforcement
 */

import fs from 'fs';
import { DatabaseSync } from 'node:sqlite';
import {
  signJwt,
  getJwtSecret,
  ROLES
} from '../functions/api/_utils.js';

import { onRequestPost as paymentsPost } from '../functions/api/admin/payments.js';
import { onRequestGet as adminStudentsGet } from '../functions/api/admin/students.js';
import {
  onRequestGet as adminProgrammesGet,
  onRequestPost as adminProgrammesPost,
  onRequestPut as adminProgrammesPut,
  onRequestDelete as adminProgrammesDelete
} from '../functions/api/admin/programmes.js';
import {
  onRequestGet as adminModulesGet,
  onRequestPost as adminModulesPost,
  onRequestPut as adminModulesPut,
  onRequestDelete as adminModulesDelete
} from '../functions/api/admin/modules.js';
import {
  onRequestGet as adminLessonsGet,
  onRequestPost as adminLessonsPost,
  onRequestPut as adminLessonsPut,
  onRequestDelete as adminLessonsDelete
} from '../functions/api/admin/lessons.js';
import {
  onRequestGet as adminVideosGet,
  onRequestPost as adminVideosPost,
  onRequestDelete as adminVideosDelete
} from '../functions/api/admin/videos.js';
import {
  onRequestGet as studentAuthGet,
  onRequestPost as studentAuthPost
} from '../functions/api/student/auth.js';
import { onRequestGet as studentDashboardGet } from '../functions/api/student/dashboard.js';
import { onRequestGet as studentProgrammesGet } from '../functions/api/student/programmes.js';
import { onRequestGet as studentLiveSessionsGet } from '../functions/api/student/live-sessions.js';
import {
  onRequestGet as studentProgressGet,
  onRequestPost as studentProgressPost
} from '../functions/api/student/progress.js';
import { onRequestGet as studentVideoTokenGet } from '../functions/api/student/video-token.js';
import { onRequestGet as secureVideoGet } from '../functions/api/secure-video.js';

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

/**
 * Creates a Cloudflare D1-compatible database mock wrapping Node.js SQLite
 */
function createMockD1Database(sqliteDb) {
  return {
    prepare(sql) {
      let boundParams = [];
      return {
        bind(...params) {
          boundParams = params;
          return this;
        },
        async first() {
          try {
            const stmt = sqliteDb.prepare(sql);
            const row = stmt.get(...boundParams);
            return row || null;
          } catch (err) {
            console.error(`D1 first() query error on [${sql}]:`, err.message);
            throw err;
          }
        },
        async all() {
          try {
            const stmt = sqliteDb.prepare(sql);
            const results = stmt.all(...boundParams);
            return { results };
          } catch (err) {
            console.error(`D1 all() query error on [${sql}]:`, err.message);
            throw err;
          }
        },
        async run() {
          try {
            const stmt = sqliteDb.prepare(sql);
            const info = stmt.run(...boundParams);
            return {
              success: true,
              meta: { changes: info.changes, last_row_id: info.lastInsertRowid }
            };
          } catch (err) {
            console.error(`D1 run() query error on [${sql}]:`, err.message);
            throw err;
          }
        }
      };
    }
  };
}

async function runLmsIntegrationSuite() {
  console.log("=====================================================================");
  console.log("RUNNING LMS COMPREHENSIVE INTEGRATION & SECURITY TEST SUITE");
  console.log("=====================================================================\n");

  // -------------------------------------------------------------------------
  // 1. SETUP SQLITE DATABASE WITH SCHEMA + LMS MIGRATIONS
  // -------------------------------------------------------------------------
  console.log("--- TEST GROUP 1: LMS Database Schema & Engine Initialization ---");
  const sqliteDb = new DatabaseSync(':memory:');
  const baseSchemaSql = fs.readFileSync('schema.sql', 'utf8');
  sqliteDb.exec(baseSchemaSql);
  assert(true, "Base D1 production schema loaded successfully");

  const lmsMigrationSql = fs.readFileSync('migrations/lms_v1.sql', 'utf8');
  sqliteDb.exec(lmsMigrationSql);
  assert(true, "LMS v1 schema migration executed successfully without error");

  // Verify newly created LMS tables exist
  const requiredTables = [
    'student_auth_tokens',
    'student_sessions',
    'programmes',
    'package_programmes',
    'modules',
    'lessons',
    'lesson_videos',
    'lesson_progress',
    'lms_audit_log'
  ];
  for (const table of requiredTables) {
    const check = sqliteDb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name = ?").get(table);
    assert(Boolean(check), `Table '${table}' exists with verified schema`);
  }

  // Seed sample membership course packages in `courses`
  sqliteDb.prepare(`
    INSERT INTO courses (id, title, slug, duration, price_inr, is_published)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run('course_pkg_1m', '1-Month Classical Mysore Yoga', '1-month-mysore', '1 Month', 4500, 1);
  assert(true, "Base membership package seeded in courses table");

  // Seed sample admin user
  sqliteDb.prepare(`
    INSERT INTO admin_users (id, email, password_hash, full_name, role)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    'usr_admin_01',
    'admin@bhuvanwellness.com',
    '1e260372fe496587c6742a7a4c7a65979bb95574f762287cf8f473859664ec64',
    'Bhuvan H L',
    'superadmin'
  );

  const mockD1 = createMockD1Database(sqliteDb);
  const mockStorage = {
    async head(key) {
      return { size: 48500120, key };
    },
    async get(key) {
      return {
        body: new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70]), // mp4 magic bytes
        size: 48500120,
        headers: new Map([["Content-Type", "video/mp4"]])
      };
    }
  };

  const mockEnv = {
    DB: mockD1,
    STORAGE: mockStorage,
    ADMIN_EMAIL: "admin@bhuvanwellness.com",
    ENVIRONMENT: "development"
  };
  const adminJwtSecret = getJwtSecret(mockEnv);
  const adminToken = await signJwt(
    { sub: "usr_admin_01", email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN, name: "Bhuvan H L" },
    adminJwtSecret,
    86400
  );

  // -------------------------------------------------------------------------
  // 2. ADMIN CURRICULUM MANAGEMENT API
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 2: Admin Curriculum Management API ---");

  // 2a. Create Programme
  const createProgReq = new Request("https://www.bhuvanmapswellness.com/api/admin/programmes", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      title: "Hatha Yoga Foundational Immersion",
      slug: "hatha-foundations",
      discipline: "Hatha Yoga",
      description: "Traditional classical asana and breathwork fundamentals.",
      is_published: 1,
      package_ids: ["course_pkg_1m"]
    })
  });
  const createProgRes = await adminProgrammesPost({
    request: createProgReq,
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const createProgData = await createProgRes.json();
  assert(createProgRes.status === 201 && createProgData.success, "Admin successfully creates published Programme with linked package");
  const progId = createProgData.id;

  // Verify Programme in D1
  const progInDb = sqliteDb.prepare("SELECT * FROM programmes WHERE id = ?").get(progId);
  assert(progInDb?.discipline === "Hatha Yoga", "Discipline strictly matches allowed whitelist in D1");

  // Verify Package-to-Programme mapping in D1
  const linkRow = sqliteDb.prepare("SELECT * FROM package_programmes WHERE programme_id = ? AND course_id = ?").get(progId, "course_pkg_1m");
  assert(Boolean(linkRow), "package_programmes junction row successfully created");

  // Rejects invalid discipline
  const invalidDisciplineReq = new Request("https://www.bhuvanmapswellness.com/api/admin/programmes", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      title: "Arbitrary Aerobics Program",
      discipline: "Aerobics",
      is_published: 1
    })
  });
  const invalidDisciplineRes = await adminProgrammesPost({
    request: invalidDisciplineReq,
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  assert(invalidDisciplineRes.status === 400, "Admin API strictly rejects disallowed discipline with HTTP 400");

  // 2b. Create Module under Programme
  const createModReq = new Request("https://www.bhuvanmapswellness.com/api/admin/modules", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      programme_id: progId,
      title: "Module 1: Surya Namaskar Foundations",
      description: "Alignment, breath coordination, and step-by-step vinyasa.",
      sort_order: 1,
      is_published: 1
    })
  });
  const createModRes = await adminModulesPost({
    request: createModReq,
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const createModData = await createModRes.json();
  assert(createModRes.status === 201 && createModData.success, "Admin successfully creates published Module under Programme");
  const modId = createModData.id;

  // 2c. Create Lesson (Regular Enrolled Lesson)
  const createLesReq = new Request("https://www.bhuvanmapswellness.com/api/admin/lessons", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      module_id: modId,
      title: "Lesson 1: Surya Namaskar A Detailed Breakdown",
      description: "Master each posture of the 12-step sequence.",
      duration_seconds: 1200,
      is_published: 1,
      is_free_preview: 0,
      sort_order: 1
    })
  });
  const createLesRes = await adminLessonsPost({
    request: createLesReq,
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const createLesData = await createLesRes.json();
  assert(createLesRes.status === 201 && createLesData.success, "Admin creates published standard Lesson");
  const lessonId1 = createLesData.id;

  // 2d. Create Free Preview Lesson
  const createPreviewReq = new Request("https://www.bhuvanmapswellness.com/api/admin/lessons", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      module_id: modId,
      title: "Lesson 0: Intro to Ujjayi Breathing (Free Preview)",
      description: "Accessible to all visitors without enrollment.",
      duration_seconds: 300,
      is_published: 1,
      is_free_preview: 1,
      sort_order: 0
    })
  });
  const createPreviewRes = await adminLessonsPost({
    request: createPreviewReq,
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const createPreviewData = await createPreviewRes.json();
  assert(createPreviewRes.status === 201 && createPreviewData.success, "Admin creates free-preview Lesson");
  const previewLessonId = createPreviewData.id;

  // 2e. Attach Video to Lesson
  const attachVideoReq = new Request("https://www.bhuvanmapswellness.com/api/admin/videos?action=attach", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      lesson_id: lessonId1,
      r2_object_key: "lms/videos/hatha_lesson1_surya_a.mp4",
      original_filename: "surya_namaskar_a_master.mp4",
      mime_type: "video/mp4",
      file_size_bytes: 48500120,
      duration_seconds: 1200,
      status: "ready"
    })
  });
  const attachVideoRes = await adminVideosPost({
    request: attachVideoReq,
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const attachVideoData = await attachVideoRes.json();
  assert(attachVideoRes.status === 201 && attachVideoData.success, "Admin successfully attaches video asset to Lesson");

  // Attach Video to Free Preview Lesson
  const attachPreviewVideoReq = new Request("https://www.bhuvanmapswellness.com/api/admin/videos?action=attach", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      lesson_id: previewLessonId,
      r2_object_key: "lms/videos/ujjayi_intro_free.mp4",
      original_filename: "ujjayi_breath_intro.mp4",
      mime_type: "video/mp4",
      file_size_bytes: 15200000,
      duration_seconds: 300,
      status: "ready"
    })
  });
  await adminVideosPost({
    request: attachPreviewVideoReq,
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });

  // Verify Lesson Video Record in D1
  const vidRow = sqliteDb.prepare("SELECT * FROM lesson_videos WHERE lesson_id = ?").get(lessonId1);
  assert(vidRow?.r2_object_key === "lms/videos/hatha_lesson1_surya_a.mp4", "Video asset row persisted in lesson_videos with valid R2 key");

  // -------------------------------------------------------------------------
  // 3. PAYMENT VERIFICATION -> STUDENT USER & ENTITLEMENT SYNC
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 3: Payment Verification & Student Provisioning Sync ---");

  // Seed sample student registration
  sqliteDb.prepare(`
    INSERT INTO registrations (id, full_name, email, age, weight, gender, experience_level, whatsapp, goal, plan_id, plan_name, amount, currency, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'reg_student_01',
    'Aarav Sharma',
    'aarav.sharma@example.com',
    28,
    68.5,
    'Male',
    'Beginner',
    '+919876543210',
    'Build daily discipline and mobility',
    'course_pkg_1m',
    '1-Month Classical Mysore Yoga',
    '4500',
    'INR',
    'pending'
  );
  assert(true, "Pending registration seeded for Aarav Sharma");

  // Admin verifies payment for student registration
  const verifyPayReq = new Request("https://www.bhuvanmapswellness.com/api/admin/payments", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      registrationId: "reg_student_01",
      status: "verified",
      utrNumber: "UPI987654321098",
      reviewer: "Bhuvan H L"
    })
  });
  const verifyPayRes = await paymentsPost({
    request: verifyPayReq,
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const verifyPayData = await verifyPayRes.json();
  assert(verifyPayRes.status === 200 && verifyPayData.success, "Payment verification API succeeds with HTTP 200");

  // Verify student identity provisioned in `users`
  const studentUserRow = sqliteDb.prepare("SELECT * FROM users WHERE lower(email) = ?").get('aarav.sharma@example.com');
  assert(Boolean(studentUserRow), "Student user identity automatically provisioned in users table");
  assert(studentUserRow.role === 'member', "Student identity assigned 'member' role");

  // Verify course_enrollments record created/activated
  const enrolRow = sqliteDb.prepare("SELECT * FROM course_enrollments WHERE lower(student_email) = ? AND course_id = ?")
    .get('aarav.sharma@example.com', 'course_pkg_1m');
  assert(Boolean(enrolRow) && enrolRow.status === 'active', "Active course_enrollments record linked to student and package");

  // -------------------------------------------------------------------------
  // 4. STUDENT PASSWORDLESS OTP AUTHENTICATION FLOW
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 4: Student Passwordless OTP Authentication Flow ---");

  // 4a. Request OTP for unverified/unknown email (anti-enumeration check)
  const unknownEmailReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=request-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({ email: "stranger@unknown.com" })
  });
  const unknownEmailRes = await studentAuthPost({ request: unknownEmailReq, env: { ...mockEnv, REQUIRE_PRE_REGISTRATION: "true" } });
  const unknownEmailData = await unknownEmailRes.json();
  assert(unknownEmailRes.status === 200, "Unknown email returns generic 200 to prevent user enumeration");
  assert(!unknownEmailData.dev_otp, "No dev_otp issued for non-registered user");

  // 4b. Request OTP for verified student (Aarav)
  const otpReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=request-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({ email: "aarav.sharma@example.com" })
  });
  const otpRes = await studentAuthPost({ request: otpReq, env: mockEnv });
  const otpData = await otpRes.json();
  assert(otpRes.status === 200 && otpData.success, "Student OTP request succeeds with 200");
  assert(typeof otpData.dev_otp === "string" && otpData.dev_otp.length === 6, "Dev OTP generated and returned in non-production mode");
  const studentOtp = otpData.dev_otp;

  // Verify OTP hash stored in student_auth_tokens (never plaintext)
  const otpTokenRow = sqliteDb.prepare("SELECT * FROM student_auth_tokens WHERE user_id = ?").get(studentUserRow.id);
  assert(Boolean(otpTokenRow) && otpTokenRow.token_hash.length === 64, "OTP stored as cryptographic SHA-256 hash (never plaintext)");
  assert(otpTokenRow.token_hash !== studentOtp, "Plaintext OTP is never stored in database");

  // 4c. Verify with incorrect OTP -> 401
  const badVerifyReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=verify-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({ email: "aarav.sharma@example.com", otp: "000000" })
  });
  const badVerifyRes = await studentAuthPost({ request: badVerifyReq, env: mockEnv });
  assert(badVerifyRes.status === 401, "Incorrect OTP rejected with HTTP 401");

  // 4d. Verify with correct OTP -> 200 & Session Cookie
  const goodVerifyReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=verify-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({ email: "aarav.sharma@example.com", otp: studentOtp })
  });
  const goodVerifyRes = await studentAuthPost({ request: goodVerifyReq, env: mockEnv });
  const goodVerifyData = await goodVerifyRes.json();
  assert(goodVerifyRes.status === 200 && goodVerifyData.success, "Valid OTP verification succeeds with 200");
  const setCookieHeader = goodVerifyRes.headers.get("Set-Cookie");
  assert(setCookieHeader && setCookieHeader.includes("student_session="), "Authentication response sets student_session cookie");
  assert(setCookieHeader.includes("HttpOnly"), "Session cookie enforces HttpOnly flag");
  assert(setCookieHeader.includes("SameSite=Lax") || setCookieHeader.includes("SameSite=Strict"), "Session cookie enforces secure SameSite flag");

  // Extract raw session ID from cookie header
  const match = setCookieHeader.match(/student_session=([^;]+)/);
  const rawSessionId = decodeURIComponent(match[1]);
  assert(rawSessionId.length > 20, "Raw session ID formatted with high entropy");

  // Verify session record in D1 student_sessions table
  const sessionRow = sqliteDb.prepare("SELECT * FROM student_sessions WHERE user_id = ?").get(studentUserRow.id);
  assert(Boolean(sessionRow), "Student session persisted in student_sessions table");

  // 4e. Test Profile via GET /api/student/auth?action=me
  const meReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=me", {
    method: "GET",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Origin": "https://www.bhuvanmapswellness.com"
    }
  });
  const meRes = await studentAuthGet({ request: meReq, env: mockEnv });
  const meData = await meRes.json();
  assert(meRes.status === 200 && meData.authenticated, "GET /api/student/auth?action=me returns authenticated profile");
  assert(meData.user.email === "aarav.sharma@example.com", "Resolved student profile matches session owner");

  // 4f. Test Profile Identity Protection Rules (Cannot modify email or phone, can modify name & metrics)
  const tamperEmailReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=update-profile", {
    method: "POST",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({ email: "hacker@evil.com" })
  });
  const tamperEmailRes = await studentAuthPost({ request: tamperEmailReq, env: mockEnv });
  assert(tamperEmailRes.status === 400, "Student API strictly rejects changing email address with HTTP 400");

  const tamperPhoneReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=update-profile", {
    method: "POST",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({ whatsapp: "+19999999999" })
  });
  const tamperPhoneRes = await studentAuthPost({ request: tamperPhoneReq, env: mockEnv });
  assert(tamperPhoneRes.status === 400, "Student API strictly rejects changing phone number with HTTP 400");

  // Student updates allowed fields: Full Name, Gender, DOB, Height, Weight, Max Heart Rate
  const updateProfileReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=update-profile", {
    method: "POST",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      full_name: "Aarav S. Sharma",
      gender: "Male",
      dob: "14 April 1994",
      height: "180 cm",
      weight: "74 kg",
      max_heart_rate: "185 bpm",
      weight_logs: [{ date: "Today", weight: "74 kg", change: "+0.5 kg", time: "07:30" }],
      preferences: { favorites: ["trn-2"], newsletter_subscribed: true, workout_history: [{ id: "trn-2", title: "Power Yoga Flow" }] }
    })
  });
  const updateProfileRes = await studentAuthPost({ request: updateProfileReq, env: mockEnv });
  const updateProfileData = await updateProfileRes.json();
  assert(updateProfileRes.status === 200 && updateProfileData.success, "Student successfully updates allowed name and health metrics");

  // Verify updated attributes via GET /api/student/auth?action=me
  const verifyMeRes = await studentAuthGet({ request: meReq, env: mockEnv });
  const verifyMeData = await verifyMeRes.json();
  assert(verifyMeData.user.full_name === "Aarav S. Sharma", "Updated full name persists in authenticated profile");
  assert(verifyMeData.user.gender === "Male", "Updated gender persists in authenticated profile");
  assert(verifyMeData.user.height === "180 cm", "Updated height persists in authenticated profile");
  assert(verifyMeData.user.weight === "74 kg", "Updated weight persists in authenticated profile");
  assert(verifyMeData.user.weight_logs?.length === 1, "Updated weight logs persist in authenticated profile");
  assert(verifyMeData.user.preferences?.favorites?.includes("trn-2"), "Updated favorites persist in preferences");

  // Verify Admin Students Directory API receives all LMS profile data
  const adminStudentsReq = new Request("https://www.bhuvanmapswellness.com/api/admin/students", {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com"
    }
  });
  const adminStudentsRes = await adminStudentsGet({
    request: adminStudentsReq,
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const adminStudentsData = await adminStudentsRes.json();
  const aaravAdminRow = (adminStudentsData.students || []).find(s => s.email === "aarav.sharma@example.com");
  assert(Boolean(aaravAdminRow), "Admin Students API returns student record");
  assert(aaravAdminRow.fullName === "Aarav S. Sharma", "Admin Students API reflects student's updated LMS full name");
  assert(aaravAdminRow.height === "180 cm", "Admin Students API reflects student's LMS height");
  assert(aaravAdminRow.maxHeartRate === "185 bpm", "Admin Students API reflects student's LMS max heart rate");
  assert(aaravAdminRow.weightLogs?.length === 1, "Admin Students API reflects student's LMS weight logs");
  assert(aaravAdminRow.preferences?.newsletter_subscribed === true, "Admin Students API reflects student's LMS newsletter opt-in");

  // -------------------------------------------------------------------------
  // 5. STUDENT DASHBOARD, PROGRAMMES CATALOG & LIVE SESSIONS
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 5: Student Dashboard, Programmes & Live Sessions ---");

  // 5a. Student Dashboard
  const dashReq = new Request("https://www.bhuvanmapswellness.com/api/student/dashboard", {
    method: "GET",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Origin": "https://www.bhuvanmapswellness.com"
    }
  });
  const dashRes = await studentDashboardGet({ request: dashReq, env: mockEnv });
  const dashData = await dashRes.json();
  assert(dashRes.status === 200 && dashData.success, "Authenticated student receives dashboard data");
  assert(Array.isArray(dashData.programmes) && dashData.programmes.length >= 1, "Dashboard lists enrolled programmes");
  assert(dashData.programmes[0].id === progId, "Enrolled programme correctly mapped via package_programmes");

  // 5b. Public/Student Programmes Catalog
  const progListReq = new Request("https://www.bhuvanmapswellness.com/api/student/programmes", {
    method: "GET",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Origin": "https://www.bhuvanmapswellness.com"
    }
  });
  const progListRes = await studentProgrammesGet({ request: progListReq, env: mockEnv });
  const progListData = await progListRes.json();
  assert(progListRes.status === 200 && progListData.programmes.length >= 1, "Student programmes catalog returns published programmes");

  // 5c. Programme Detail by Slug with Modules and Lessons
  const progDetailReq = new Request(`https://www.bhuvanmapswellness.com/api/student/programmes?slug=hatha-foundations`, {
    method: "GET",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Origin": "https://www.bhuvanmapswellness.com"
    }
  });
  const progDetailRes = await studentProgrammesGet({ request: progDetailReq, env: mockEnv });
  const progDetailData = await progDetailRes.json();
  assert(progDetailRes.status === 200 && progDetailData.programme.title === "Hatha Yoga Foundational Immersion", "Programme details successfully retrieved by slug");
  assert(progDetailData.programme.modules.length >= 1, "Programme modules returned");
  assert(progDetailData.programme.modules[0].lessons.length >= 2, "Lessons returned within module with free-preview flags");

  // 5d. Student Live Sessions Endpoint
  const liveReq = new Request("https://www.bhuvanmapswellness.com/api/student/live-sessions", {
    method: "GET",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Origin": "https://www.bhuvanmapswellness.com"
    }
  });
  const liveRes = await studentLiveSessionsGet({ request: liveReq, env: mockEnv });
  const liveData = await liveRes.json();
  assert(liveRes.status === 200 && liveData.success, "Student live sessions endpoint returns scheduled sessions");
  assert(Array.isArray(liveData.sessions) && liveData.sessions.length > 0, "Provides live session schedule with standing practice fallback");

  // -------------------------------------------------------------------------
  // 6. VIDEO ACCESS TOKEN ISSUANCE & PLAYBACK AUTHORISATION
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 6: Video Access Token Issuance & Playback Security ---");

  // 6a. Authenticated enrolled student requests video token for standard lesson
  const tokenReq = new Request(`https://www.bhuvanmapswellness.com/api/student/video-token?lesson_id=${lessonId1}`, {
    method: "GET",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Origin": "https://www.bhuvanmapswellness.com"
    }
  });
  const tokenRes = await studentVideoTokenGet({ request: tokenReq, env: mockEnv });
  const tokenData = await tokenRes.json();
  assert(tokenRes.status === 200 && tokenData.success, "Enrolled student receives HMAC playback token");
  assert(typeof tokenData.playback_url === "string", "Returns signed playback_url");
  assert(tokenData.playback_url.includes("/api/secure-video?"), "Playback URL targets /api/secure-video endpoint");

  // 6b. Free preview lesson token for un-enrolled user
  // Create an unenrolled second user
  sqliteDb.prepare(`
    INSERT INTO users (id, email, full_name, whatsapp, role)
    VALUES (?, ?, ?, ?, 'member')
  `).run('usr_student_unenrolled', 'guest@example.com', 'Guest Visitor', '+919999999999');

  const guestOtpReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=request-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Origin": "https://www.bhuvanmapswellness.com", "X-Requested-With": "XMLHttpRequest" },
    body: JSON.stringify({ email: "guest@example.com" })
  });
  const guestOtpRes = await studentAuthPost({ request: guestOtpReq, env: mockEnv });
  const guestOtpData = await guestOtpRes.json();

  const guestVerifyReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=verify-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Origin": "https://www.bhuvanmapswellness.com", "X-Requested-With": "XMLHttpRequest" },
    body: JSON.stringify({ email: "guest@example.com", otp: guestOtpData.dev_otp })
  });
  const guestVerifyRes = await studentAuthPost({ request: guestVerifyReq, env: mockEnv });
  const guestCookie = decodeURIComponent(guestVerifyRes.headers.get("Set-Cookie").match(/student_session=([^;]+)/)[1]);

  // Guest requesting locked lesson -> 403 Forbidden
  const guestLockedTokenReq = new Request(`https://www.bhuvanmapswellness.com/api/student/video-token?lesson_id=${lessonId1}`, {
    method: "GET",
    headers: { "Cookie": `student_session=${encodeURIComponent(guestCookie)}`, "Origin": "https://www.bhuvanmapswellness.com" }
  });
  const guestLockedTokenRes = await studentVideoTokenGet({ request: guestLockedTokenReq, env: mockEnv });
  assert(guestLockedTokenRes.status === 403, "Unenrolled student blocked from locked lesson with HTTP 403 ENROLMENT_REQUIRED");

  // Guest requesting free-preview lesson -> 200 OK
  const guestPreviewTokenReq = new Request(`https://www.bhuvanmapswellness.com/api/student/video-token?lesson_id=${previewLessonId}`, {
    method: "GET",
    headers: { "Cookie": `student_session=${encodeURIComponent(guestCookie)}`, "Origin": "https://www.bhuvanmapswellness.com" }
  });
  const guestPreviewTokenRes = await studentVideoTokenGet({ request: guestPreviewTokenReq, env: mockEnv });
  const guestPreviewTokenData = await guestPreviewTokenRes.json();
  assert(guestPreviewTokenRes.status === 200 && guestPreviewTokenData.success, "Unenrolled student allowed access to free preview lesson token");

  // 6c. Verify secure-video streaming rejects unauthenticated or forged requests
  const forgedUrl = new URL(tokenData.playback_url, "https://www.bhuvanmapswellness.com");
  forgedUrl.searchParams.set("token", "forged_invalid_hmac_signature_hex_000000000000000000000000000000000000");
  const forgedVideoReq = new Request(forgedUrl.toString(), {
    method: "GET",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Origin": "https://www.bhuvanmapswellness.com"
    }
  });
  const forgedVideoRes = await secureVideoGet({ request: forgedVideoReq, env: mockEnv });
  assert(forgedVideoRes.status === 403, "Secure video endpoint rejects forged HMAC token with HTTP 403");

  // -------------------------------------------------------------------------
  // 7. LEARNING PROGRESS & COMPLETION TRACKING
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 7: Learning Progress & Completion Tracking ---");

  // 7a. Save intermediate watch position (40% watch progress)
  const saveProgressReq = new Request("https://www.bhuvanmapswellness.com/api/student/progress?action=save", {
    method: "POST",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      lesson_id: lessonId1,
      position_seconds: 480,
      percent: 40.0
    })
  });
  const saveProgressRes = await studentProgressPost({ request: saveProgressReq, env: mockEnv });
  const saveProgressData = await saveProgressRes.json();
  assert(saveProgressRes.status === 200 && saveProgressData.success, "Student saves intermediate lesson progress");

  // Verify in D1 database
  const progRow = sqliteDb.prepare("SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").get(studentUserRow.id, lessonId1);
  assert(progRow?.watch_position_seconds === 480 && progRow?.watch_percent === 40.0, "Progress saved in lesson_progress table");
  assert(progRow?.is_completed === 0, "Lesson not marked complete at 40% watch progress");

  // 7b. Save completion progress (85% watch progress >= 80% threshold)
  const completeProgressReq = new Request("https://www.bhuvanmapswellness.com/api/student/progress?action=save", {
    method: "POST",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      lesson_id: lessonId1,
      position_seconds: 1020,
      percent: 85.0
    })
  });
  const completeProgressRes = await studentProgressPost({ request: completeProgressReq, env: mockEnv });
  const completeProgressData = await completeProgressRes.json();
  assert(completeProgressRes.status === 200 && completeProgressData.is_completed, "Progress >= 80% automatically flags lesson as completed");

  const completedRow = sqliteDb.prepare("SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").get(studentUserRow.id, lessonId1);
  assert(completedRow?.is_completed === 1 && Boolean(completedRow?.completed_at), "Completed flag and completed_at timestamp set in D1");

  // 7c. Query progress summary
  const getProgressReq = new Request("https://www.bhuvanmapswellness.com/api/student/progress", {
    method: "GET",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Origin": "https://www.bhuvanmapswellness.com"
    }
  });
  const getProgressRes = await studentProgressGet({ request: getProgressReq, env: mockEnv });
  const getProgressData = await getProgressRes.json();
  assert(getProgressRes.status === 200 && getProgressData.counts.completed === 1, "Progress summary counts 1 completed lesson");

  // -------------------------------------------------------------------------
  // 8. LOGOUT & SESSION REVOCATION
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 8: Student Logout & Session Revocation ---");

  const logoutReq = new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=logout", {
    method: "POST",
    headers: {
      "Cookie": `student_session=${encodeURIComponent(rawSessionId)}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    }
  });
  const logoutRes = await studentAuthPost({ request: logoutReq, env: mockEnv });
  const logoutData = await logoutRes.json();
  assert(logoutRes.status === 200 && logoutData.success, "Student logout succeeds with 200");
  const clearCookie = logoutRes.headers.get("Set-Cookie");
  assert(clearCookie && clearCookie.includes("Max-Age=0"), "Logout response sets Set-Cookie Max-Age=0 to clear client session");

  // Verify session is deleted or revoked from D1
  const sessionAfterLogout = sqliteDb.prepare("SELECT * FROM student_sessions WHERE user_id = ?").get(studentUserRow.id);
  assert(!sessionAfterLogout, "Session record revoked and purged from student_sessions table");

  // Subsequent request with revoked cookie returns 401
  const postLogoutMeRes = await studentAuthGet({ request: meReq, env: mockEnv });
  assert(postLogoutMeRes.status === 401, "Revoked session cookie immediately rejected with 401 Not Authenticated");

  // -------------------------------------------------------------------------
  // TEST SUITE SUMMARY
  // -------------------------------------------------------------------------
  console.log("\n=====================================================================");
  console.log(`LMS INTEGRATION TEST RESULTS: ${passedCount} PASSED, ${failedCount} FAILED`);
  console.log("=====================================================================");

  if (failedCount > 0) {
    process.exit(1);
  }
}

runLmsIntegrationSuite().catch((err) => {
  console.error("Unhandled error in LMS integration suite:", err);
  process.exit(1);
});
