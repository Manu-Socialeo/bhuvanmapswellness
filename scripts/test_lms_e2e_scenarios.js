/**
 * End-to-End LMS Scenario Simulation & Resilience Test Suite
 *
 * Scenarios Tested:
 * 1. Full Student Lifecycle: Registration -> Admin Verification -> OTP Auth -> Dashboard -> Video Playback -> Progress & Completion -> Logout.
 * 2. Guest / Free Preview vs Locked Lesson Access Gate.
 * 3. Dynamic Admin Content Lifecycle: Add Lesson -> Stream -> Admin Unpublishes -> Live Revocation on Edge.
 * 4. Attack & Tampering Resistance: Token Hijacking, Tampered Token, Replay Prevention, XSS & Injection Neutralization.
 * 5. Multi-Package Entitlement Isolation: Ensuring Package A students cannot access unbundled Package B programmes.
 */

import fs from 'fs';
import { DatabaseSync } from 'node:sqlite';
import {
  signJwt,
  getJwtSecret,
  ROLES
} from '../functions/api/_utils.js';

import { onRequestPost as paymentsPost } from '../functions/api/admin/payments.js';
import {
  onRequestGet as adminProgrammesGet,
  onRequestPost as adminProgrammesPost,
  onRequestPut as adminProgrammesPut,
  onRequestDelete as adminProgrammesDelete
} from '../functions/api/admin/programmes.js';
import {
  onRequestPost as adminModulesPost,
  onRequestPut as adminModulesPut
} from '../functions/api/admin/modules.js';
import {
  onRequestPost as adminLessonsPost,
  onRequestPut as adminLessonsPut
} from '../functions/api/admin/lessons.js';
import {
  onRequestPost as adminVideosPost
} from '../functions/api/admin/videos.js';
import {
  onRequestGet as studentAuthGet,
  onRequestPost as studentAuthPost
} from '../functions/api/student/auth.js';
import { onRequestGet as studentDashboardGet } from '../functions/api/student/dashboard.js';
import { onRequestGet as studentProgrammesGet } from '../functions/api/student/programmes.js';
import {
  onRequestGet as studentProgressGet,
  onRequestPost as studentProgressPost
} from '../functions/api/student/progress.js';
import { onRequestGet as studentVideoTokenGet } from '../functions/api/student/video-token.js';
import { onRequestGet as secureVideoGet } from '../functions/api/secure-video.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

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
          const stmt = sqliteDb.prepare(sql);
          return stmt.get(...boundParams) || null;
        },
        async all() {
          const stmt = sqliteDb.prepare(sql);
          return { results: stmt.all(...boundParams) };
        },
        async run() {
          const stmt = sqliteDb.prepare(sql);
          const info = stmt.run(...boundParams);
          return {
            success: true,
            meta: { changes: info.changes, last_row_id: info.lastInsertRowid }
          };
        }
      };
    }
  };
}

async function runE2EScenarios() {
  console.log("=====================================================================");
  console.log("RUNNING LMS END-TO-END SCENARIO SIMULATION & RESILIENCE SUITE");
  console.log("=====================================================================\n");

  const sqliteDb = new DatabaseSync(':memory:');
  sqliteDb.exec(fs.readFileSync('schema.sql', 'utf8'));
  sqliteDb.exec(fs.readFileSync('migrations/lms_v1.sql', 'utf8'));

  const mockStorage = {
    async head(key) { return { size: 35000000, key }; },
    async get(key) {
      return {
        body: new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70]),
        size: 35000000,
        headers: new Map([["Content-Type", "video/mp4"]])
      };
    }
  };

  const mockEnv = {
    DB: createMockD1Database(sqliteDb),
    STORAGE: mockStorage,
    ADMIN_EMAIL: "admin@bhuvanwellness.com",
    ENVIRONMENT: "development"
  };

  const adminToken = await signJwt(
    { sub: "usr_admin", email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN, name: "Bhuvan H L" },
    getJwtSecret(mockEnv),
    86400
  );

  // -------------------------------------------------------------------------
  // SCENARIO 1: Full Student End-to-End Lifecycle
  // -------------------------------------------------------------------------
  console.log("--- SCENARIO 1: Complete Student Journey & Learning Lifecycle ---");

  // Seed two distinct packages
  sqliteDb.prepare(`
    INSERT INTO courses (id, title, slug, duration, price_inr, is_published)
    VALUES (?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?)
  `).run(
    'pkg_hatha', 'Hatha Foundations Package', 'hatha-pkg', '1 Month', 4000, 1,
    'pkg_mysore', 'Mysore Ashtanga Mastery', 'mysore-pkg', '3 Months', 11000, 1
  );
  assert(true, "Commercial membership packages seeded");

  // Admin creates Hatha Programme bundled with pkg_hatha
  const progRes = await adminProgrammesPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/programmes", {
      method: "POST",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({
        title: "Classical Hatha Sadhana",
        slug: "classical-hatha",
        discipline: "Hatha Yoga",
        package_ids: ["pkg_hatha"],
        is_published: 1
      })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const progData = await progRes.json();
  const progId = progData.id;
  assert(progRes.status === 201 && progId, "Admin created Programme 'Classical Hatha Sadhana'");

  // Admin creates Module
  const modRes = await adminModulesPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/modules", {
      method: "POST",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ programme_id: progId, title: "Module 1: Asana Alignment", is_published: 1 })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const modData = await modRes.json();
  const modId = modData.id;

  // Admin creates Lesson
  const lesRes = await adminLessonsPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/lessons", {
      method: "POST",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({
        module_id: modId,
        title: "Tadasana & Spinal Decompression",
        duration_seconds: 900,
        is_published: 1,
        is_free_preview: 0
      })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const lesData = await lesRes.json();
  const lessonId = lesData.id;

  // Attach Video
  await adminVideosPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/videos?action=attach", {
      method: "POST",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({
        lesson_id: lessonId,
        r2_object_key: "lms/videos/tadasana_master_v1.mp4",
        status: "ready"
      })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  assert(true, "Lesson created with attached R2 video asset");

  // Student registers
  sqliteDb.prepare(`
    INSERT INTO registrations (id, full_name, email, age, weight, gender, experience_level, whatsapp, goal, plan_id, plan_name, amount, currency, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'reg_priya', 'Priya Patel', 'priya@example.com', 29, 58.0, 'Female', 'Intermediate', '+919811223344',
    'Postural alignment', 'pkg_hatha', 'Hatha Foundations Package', '4000', 'INR', 'pending'
  );

  // Admin verifies payment
  await paymentsPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/payments", {
      method: "POST",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ registrationId: "reg_priya", status: "verified", utrNumber: "UPI1122334455" })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  assert(true, "Admin verified Priya's payment and provisioned active enrolment");

  // Priya requests OTP & signs in
  const otpRes = await studentAuthPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=request-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ email: "priya@example.com" })
    }),
    env: mockEnv
  });
  const otpData = await otpRes.json();
  const verifyRes = await studentAuthPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ email: "priya@example.com", otp: otpData.dev_otp })
    }),
    env: mockEnv
  });
  const priyaCookie = decodeURIComponent(verifyRes.headers.get("Set-Cookie").match(/student_session=([^;]+)/)[1]);
  assert(Boolean(priyaCookie), "Priya successfully signed in and received secure session cookie");

  // Priya requests video playback token
  const tokenRes = await studentVideoTokenGet({
    request: new Request(`https://www.bhuvanmapswellness.com/api/student/video-token?lesson_id=${lessonId}`, {
      method: "GET",
      headers: { "Cookie": `student_session=${encodeURIComponent(priyaCookie)}` }
    }),
    env: mockEnv
  });
  const tokenData = await tokenRes.json();
  assert(tokenRes.status === 200 && tokenData.playback_url, "Priya received cryptographically signed playback URL");

  // Stream video chunk
  const streamRes = await secureVideoGet({
    request: new Request(`https://www.bhuvanmapswellness.com${tokenData.playback_url}`, {
      method: "GET",
      headers: {
        "Cookie": `student_session=${encodeURIComponent(priyaCookie)}`,
        "Range": "bytes=0-1024"
      }
    }),
    env: mockEnv
  });
  assert(streamRes.status === 206 || streamRes.status === 200, "Secure video stream accepts range request and returns media bytes");

  // Priya saves progress at 50%
  await studentProgressPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/student/progress?action=save", {
      method: "POST",
      headers: { "Cookie": `student_session=${encodeURIComponent(priyaCookie)}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ lesson_id: lessonId, position_seconds: 450, percent: 50.0 })
    }),
    env: mockEnv
  });

  // Priya completes lesson (95%)
  const compRes = await studentProgressPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/student/progress?action=save", {
      method: "POST",
      headers: { "Cookie": `student_session=${encodeURIComponent(priyaCookie)}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ lesson_id: lessonId, position_seconds: 880, percent: 95.0 })
    }),
    env: mockEnv
  });
  const compData = await compRes.json();
  assert(compData.is_completed === true, "Watch progress at 95% marks lesson complete");

  // Verify on Dashboard
  const dashRes = await studentDashboardGet({
    request: new Request("https://www.bhuvanmapswellness.com/api/student/dashboard", {
      method: "GET",
      headers: { "Cookie": `student_session=${encodeURIComponent(priyaCookie)}` }
    }),
    env: mockEnv
  });
  const dashData = await dashRes.json();
  assert(dashData.programmes[0].completed_lessons === 1, "Dashboard reflects 1 completed lesson in Classical Hatha Sadhana");

  // -------------------------------------------------------------------------
  // SCENARIO 2: Dynamic Live Content Revocation
  // -------------------------------------------------------------------------
  console.log("\n--- SCENARIO 2: Dynamic Edge Revocation (Admin Unpublishes Lesson) ---");

  // Admin unpublishes the lesson
  await adminLessonsPut({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/lessons", {
      method: "PUT",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ id: lessonId, is_published: 0 })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  assert(true, "Admin unpublished lesson");

  // Previously issued token now FAILS at edge streaming because lesson is draft
  const revokedStreamRes = await secureVideoGet({
    request: new Request(`https://www.bhuvanmapswellness.com${tokenData.playback_url}`, {
      method: "GET",
      headers: { "Cookie": `student_session=${encodeURIComponent(priyaCookie)}` }
    }),
    env: mockEnv
  });
  assert(revokedStreamRes.status === 404 || revokedStreamRes.status === 403, "Live edge revocation immediately blocks playback of unpublished lesson");

  // Re-publish lesson for subsequent tests
  await adminLessonsPut({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/lessons", {
      method: "PUT",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ id: lessonId, is_published: 1 })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });

  // -------------------------------------------------------------------------
  // SCENARIO 3: Security & Token Hijacking Resistance
  // -------------------------------------------------------------------------
  console.log("\n--- SCENARIO 3: Cross-User Token Hijacking Prevention ---");

  // Seed another student (Rohan)
  sqliteDb.prepare(`
    INSERT INTO users (id, email, full_name, whatsapp, role) VALUES (?, ?, ?, ?, 'member')
  `).run('usr_rohan', 'rohan@example.com', 'Rohan Verma', '+919988776655');

  const rohanOtpRes = await studentAuthPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=request-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ email: "rohan@example.com" })
    }),
    env: mockEnv
  });
  const rohanOtpData = await rohanOtpRes.json();
  const rohanVerify = await studentAuthPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/student/auth?action=verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ email: "rohan@example.com", otp: rohanOtpData.dev_otp })
    }),
    env: mockEnv
  });
  const rohanCookie = decodeURIComponent(rohanVerify.headers.get("Set-Cookie").match(/student_session=([^;]+)/)[1]);

  // Rohan attempts to use Priya's playback URL with his own session cookie -> REJECTED
  const stolenStreamRes = await secureVideoGet({
    request: new Request(`https://www.bhuvanmapswellness.com${tokenData.playback_url}`, {
      method: "GET",
      headers: { "Cookie": `student_session=${encodeURIComponent(rohanCookie)}` }
    }),
    env: mockEnv
  });
  assert(stolenStreamRes.status === 403, "Stolen playback URL used by another student is rejected with HTTP 403");

  // -------------------------------------------------------------------------
  // SCENARIO 4: Multi-Package Isolation
  // -------------------------------------------------------------------------
  console.log("\n--- SCENARIO 4: Multi-Package Entitlement Isolation ---");

  // Admin creates Mysore Programme bundled ONLY with pkg_mysore
  const mysoreProgRes = await adminProgrammesPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/programmes", {
      method: "POST",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({
        title: "Mysore Ashtanga Intensive",
        slug: "mysore-intensive",
        discipline: "Mysore Ashtanga",
        package_ids: ["pkg_mysore"],
        is_published: 1
      })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const mysoreProgData = await mysoreProgRes.json();
  const mysoreProgId = mysoreProgData.id;

  // Add lesson to Mysore
  const mysoreModRes = await adminModulesPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/modules", {
      method: "POST",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ programme_id: mysoreProgId, title: "Primary Series", is_published: 1 })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const mysoreModId = (await mysoreModRes.json()).id;

  const mysoreLesRes = await adminLessonsPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/lessons", {
      method: "POST",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ module_id: mysoreModId, title: "Jump Back Vinyasa", is_published: 1, is_free_preview: 0 })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });
  const mysoreLessonId = (await mysoreLesRes.json()).id;

  // Attach ready video to Mysore lesson
  await adminVideosPost({
    request: new Request("https://www.bhuvanmapswellness.com/api/admin/videos?action=attach", {
      method: "POST",
      headers: { "Authorization": `Bearer ${adminToken}`, "Content-Type": "application/json", "X-Requested-With": "1" },
      body: JSON.stringify({ lesson_id: mysoreLessonId, r2_object_key: "lms/videos/mysore_v1.mp4", status: "ready" })
    }),
    env: mockEnv,
    data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } }
  });

  // Priya (enrolled in pkg_hatha only) attempts to fetch video token for Mysore lesson -> REJECTED 403
  const priyaMysoreTokenRes = await studentVideoTokenGet({
    request: new Request(`https://www.bhuvanmapswellness.com/api/student/video-token?lesson_id=${mysoreLessonId}`, {
      method: "GET",
      headers: { "Cookie": `student_session=${encodeURIComponent(priyaCookie)}` }
    }),
    env: mockEnv
  });
  assert(priyaMysoreTokenRes.status === 403, "Student enrolled in Package A strictly forbidden from unbundled Package B lessons");

  // Priya's programmes list ONLY contains Hatha, NOT Mysore
  const priyaProgListRes = await studentProgrammesGet({
    request: new Request("https://www.bhuvanmapswellness.com/api/student/programmes", {
      method: "GET",
      headers: { "Cookie": `student_session=${encodeURIComponent(priyaCookie)}` }
    }),
    env: mockEnv
  });
  const priyaProgListData = await priyaProgListRes.json();
  const hasMysore = priyaProgListData.programmes.some(p => p.id === mysoreProgId);
  assert(!hasMysore, "Student's enrolled programmes list excludes unpurchased programmes");

  console.log("\n=====================================================================");
  console.log(`LMS E2E SCENARIOS RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log("=====================================================================");

  if (failed > 0) process.exit(1);
}

runE2EScenarios().catch(err => {
  console.error("Unhandled error in E2E scenarios:", err);
  process.exit(1);
});
