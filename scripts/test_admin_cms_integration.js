/**
 * Comprehensive Automated Verification Suite for Admin Dashboard & CMS Integration
 *
 * Verifies End-to-End System Connectivity:
 * 1. Cloudflare D1 Real SQLite Schema & Table Integrity (v5.0 Security Schema)
 * 2. Admin Cryptographic Authentication & RBAC Gate
 * 3. Public Registration -> Database -> Admin Students Directory Flow
 * 4. Admin Student Modification & Status Transition
 * 5. Admin Payment Verification & Automated Invoice Generation Flow
 * 6. Blog CMS Creation -> Database (blog_posts) -> Public Website (/api/blogs) Flow
 * 7. Blog CMS Update -> Instant Public Reflection Flow
 * 8. Blog CMS Deletion -> Instant Public Removal Flow
 * 9. Course Catalog CRUD & Enrollment Integration
 * 10. Studio & Gateway Settings Persistence Flow
 * 11. Dashboard Overview Analytics & Real-Time KPIs
 * 12. AdminAPI Client Contract & Method Mapping
 */

import fs from 'fs';
import { DatabaseSync } from 'node:sqlite';
import {
  signJwt,
  verifyJwt,
  getJwtSecret,
  ROLES
} from '../functions/api/_utils.js';

import { onRequest as adminMiddleware } from '../functions/api/admin/_middleware.js';
import { onRequestPost as loginPost, onRequestGet as loginGet } from '../functions/api/admin/login.js';
import { onRequestGet as overviewGet } from '../functions/api/admin/overview.js';
import {
  onRequestGet as studentsGet,
  onRequestPost as studentsPost,
  onRequestPut as studentsPut,
  onRequestDelete as studentsDelete
} from '../functions/api/admin/students.js';
import {
  onRequestGet as blogsGet,
  onRequestPost as blogsPost,
  onRequestPut as blogsPut,
  onRequestDelete as blogsDelete
} from '../functions/api/admin/blogs.js';
import {
  onRequestGet as coursesGet,
  onRequestPost as coursesPost,
  onRequestPut as coursesPut,
  onRequestDelete as coursesDelete
} from '../functions/api/admin/courses.js';
import {
  onRequestGet as invoicesGet,
  onRequestPost as invoicesPost,
  onRequestPut as invoicesPut,
  onRequestDelete as invoicesDelete
} from '../functions/api/admin/invoices.js';
import {
  onRequestGet as paymentsGet,
  onRequestPost as paymentsPost
} from '../functions/api/admin/payments.js';
import {
  onRequestGet as settingsGet,
  onRequestPut as settingsPut
} from '../functions/api/admin/settings.js';
import { onRequestPost as registerPost } from '../functions/api/register.js';
import { onRequestGet as publicBlogsGet } from '../functions/api/blogs.js';
import { AdminAPI } from '../public/admin/admin-api.js';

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

async function runIntegrationSuite() {
  console.log("=====================================================================");
  console.log("RUNNING ADMIN DASHBOARD & CMS INTEGRATION TEST SUITE");
  console.log("=====================================================================\n");

  // -------------------------------------------------------------------------
  // 1. SETUP REAL SQLITE DATABASE WITH PRODUCTION D1 SCHEMA
  // -------------------------------------------------------------------------
  console.log("--- TEST GROUP 1: Database Schema & Engine Initialization ---");
  const sqliteDb = new DatabaseSync(':memory:');
  const schemaSql = fs.readFileSync('schema.sql', 'utf8');
  sqliteDb.exec(schemaSql);
  assert(true, "Production D1 schema loaded and executed in SQLite without errors");

  // Seed sample admin user
  sqliteDb.prepare(`
    INSERT INTO admin_users (id, email, password_hash, full_name, role)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    'usr_admin_01',
    'admin@bhuvanwellness.com',
    '1e260372fe496587c6742a7a4c7a65979bb95574f762287cf8f473859664ec64', // sha256 of superadmin password
    'Bhuvan H L',
    'superadmin'
  );
  assert(true, "Superadmin account seeded into admin_users table");

  const mockD1 = createMockD1Database(sqliteDb);
  const mockEnv = {
    DB: mockD1,
    ADMIN_EMAIL: "admin@bhuvanwellness.com"
  };
  const jwtSecret = getJwtSecret(mockEnv);

  // -------------------------------------------------------------------------
  // 2. ADMIN AUTHENTICATION & EDGE MIDDLEWARE GATE
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 2: Admin Authentication & Middleware Gate ---");
  const adminToken = await signJwt(
    { sub: "usr_admin_01", email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN, name: "Bhuvan H L" },
    jwtSecret,
    86400
  );
  assert(typeof adminToken === "string" && adminToken.length > 50, "Generated cryptographically signed admin session token");

  // Verify unauthenticated request to /api/admin/students is blocked
  const unauthReq = new Request("https://www.bhuvanmapswellness.com/api/admin/students", {
    method: "GET",
    headers: { "Origin": "https://www.bhuvanmapswellness.com" }
  });
  let nextPassed = false;
  const blockedRes = await adminMiddleware({
    request: unauthReq,
    env: mockEnv,
    next: async () => { nextPassed = true; return new Response("{}"); }
  });
  assert(blockedRes.status === 401 && !nextPassed, "Edge middleware rejects unauthenticated access to /api/admin/students with 401");

  // Verify authenticated request is admitted
  const authReq = new Request("https://www.bhuvanmapswellness.com/api/admin/students", {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    }
  });
  const middlewareContext = {
    request: authReq,
    env: mockEnv,
    data: {},
    next: async () => {
      return new Response(JSON.stringify({ success: true }), {
        headers: { "Content-Type": "application/json" }
      });
    }
  };
  const admittedRes = await adminMiddleware(middlewareContext);
  assert(admittedRes.status === 200, "Edge middleware admits valid Bearer token and attaches user credentials");

  // -------------------------------------------------------------------------
  // 3. PUBLIC STUDENT REGISTRATION -> ADMIN STUDENTS DIRECTORY
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 3: Public Registration -> Admin Students Flow ---");
  const studentPayload = {
    fullName: "Ananya Sharma",
    email: "ananya.sharma@gmail.com",
    whatsapp: "+919901874290",
    age: 27,
    weight: 56.5,
    gender: "Female",
    experienceLevel: "Beginner",
    goal: "Morning routine consistency, spinal posture correction, and mental relaxation.",
    planId: "3-month",
    planName: "3 MONTHS (50% OFF)",
    amount: "5000",
    currency: "INR",
    utrNumber: "411200192837"
  };

  const regReq = new Request("https://www.bhuvanmapswellness.com/api/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify(studentPayload)
  });

  const regRes = await registerPost({ request: regReq, env: mockEnv });
  assert(regRes.status === 201, "Public registration endpoint returns 201 Created");
  const regData = await regRes.json();
  assert(regData.success === true && regData.registrationId, "Registration response contains new registrationId: " + regData.registrationId);

  // Check admin directory immediately reflects new student
  const studentsListReq = new Request("https://www.bhuvanmapswellness.com/api/admin/students", {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    }
  });
  const studentsRes = await studentsGet({ request: studentsListReq, env: mockEnv, data: { user: { role: ROLES.SUPERADMIN } } });
  assert(studentsRes.status === 200, "GET /api/admin/students returns 200 OK");
  const studentsData = await studentsRes.json();
  assert(studentsData.success === true && studentsData.students.length > 0, "Admin students directory returns non-empty student list");
  const foundStudent = studentsData.students.find(s => s.email === "ananya.sharma@gmail.com");
  assert(Boolean(foundStudent), "Newly registered student 'Ananya Sharma' appears in the Admin Directory");
  assert(foundStudent?.status === "pending", "Student initial status is correctly 'pending'");
  assert(foundStudent?.utrNumber === "411200192837", "UTR Number '411200192837' is accurately stored");

  // -------------------------------------------------------------------------
  // 4. ADMIN STUDENT STATUS TRANSITION & MODIFICATION
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 4: Admin Student Updates & Modifications ---");
  const updateReq = new Request("https://www.bhuvanmapswellness.com/api/admin/students", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      id: foundStudent.id,
      status: "verified",
      googleMeetAdded: true
    })
  });
  const updateRes = await studentsPut({ request: updateReq, env: mockEnv, data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } } });
  assert(updateRes.status === 200, "PUT /api/admin/students updates student status with 200 OK");

  // Verify change in SQLite DB
  const dbStudent = sqliteDb.prepare("SELECT * FROM registrations WHERE id = ?").get(foundStudent.id);
  assert(dbStudent.status === "verified", "D1 database status successfully transitioned to 'verified'");
  assert(dbStudent.google_meet_added === 1, "D1 database google_meet_added flag updated to 1");

  // -------------------------------------------------------------------------
  // 5. ADMIN PAYMENT VERIFICATION & INVOICE LEDGER FLOW
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 5: Payment Approval & Auto-Invoice Generation ---");
  const payVerifyReq = new Request("https://www.bhuvanmapswellness.com/api/admin/payments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      registrationId: foundStudent.id,
      status: "verified",
      utrNumber: "411200192837",
      reviewer: "Bhuvan H L"
    })
  });
  const payVerifyRes = await paymentsPost({ request: payVerifyReq, env: mockEnv, data: { user: { role: ROLES.SUPERADMIN } } });
  assert(payVerifyRes.status === 200, "POST /api/admin/payments completes with 200 OK");

  // Verify Invoice was created in D1
  const dbInvoice = sqliteDb.prepare("SELECT * FROM invoices WHERE registration_id = ?").get(foundStudent.id);
  assert(Boolean(dbInvoice), "Tax Invoice automatically generated in invoices table for approved registration");
  assert(dbInvoice.student_name === "Ananya Sharma", "Invoice has correct student name");
  assert(dbInvoice.amount === 5000, "Invoice has correct amount: ₹5,000");
  assert(dbInvoice.status === "paid", "Invoice status is 'paid'");

  // Verify Invoices Admin API returns the invoice
  const invReq = new Request("https://www.bhuvanmapswellness.com/api/admin/invoices", {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    }
  });
  const invRes = await invoicesGet({ request: invReq, env: mockEnv, data: { user: { role: ROLES.SUPERADMIN } } });
  assert(invRes.status === 200, "GET /api/admin/invoices returns 200 OK");
  const invData = await invRes.json();
  assert(invData.invoices.some(i => i.studentName === "Ananya Sharma"), "Generated invoice appears in Admin Invoices Ledger");

  // -------------------------------------------------------------------------
  // 6. BLOG CMS: CREATE -> DATABASE -> PUBLIC BLOG API
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 6: Blog CMS Creation -> Public Website Integration ---");
  const blogPayload = {
    title: "Neurobiology of Pranayama in the Mysore Tradition",
    slug: "neurobiology-of-pranayama-mysore-tradition",
    category: "Pranayama & Breath",
    excerpt: "How rhythmic morning breath retention modulates vagal tone and elevates HRV.",
    content: "### The Mysore Morning Breathwork Protocol\n\nPracticing pranayama in Brahma Muhurta directly influences the autonomic nervous system via the vagus nerve and baroreflex loops. Extending exhalations stimulates acetylcholine release to decelerate heart rate, while conscious breath retention (Kumbhaka) conditions cellular carbon dioxide tolerance, triggering the Bohr effect to release bound oxygen from hemoglobin into brain and heart tissues.\n\nRegular 5:45 AM sadhana cultivates physiological stability that persists throughout the day.",
    featuredImage: "/images/classes/pranayama.jpg",
    author: "Bhuvan H L",
    tags: "Pranayama, Vagus Nerve, Mysore Yoga, HRV, Kumbhaka",
    metaTitle: "Neurobiology of Pranayama | Bhuvan Maps Wellness",
    metaDescription: "Understand how Mysore tradition breathwork optimizes cellular oxygen delivery.",
    keywords: "pranayama, mysore yoga, vagus nerve, breath retention",
    isPublished: true
  };

  const blogCreateReq = new Request("https://www.bhuvanmapswellness.com/api/admin/blogs", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify(blogPayload)
  });

  const blogCreateRes = await blogsPost({ request: blogCreateReq, env: mockEnv, data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } } });
  assert(blogCreateRes.status === 201, "POST /api/admin/blogs creates article with 201 Created");
  const blogCreateData = await blogCreateRes.json();
  const createdPostId = blogCreateData.id;
  assert(Boolean(createdPostId), "Blog creation returned post ID: " + createdPostId);

  // Check article exists in D1 blog_posts table
  const dbPost = sqliteDb.prepare("SELECT * FROM blog_posts WHERE id = ?").get(createdPostId);
  assert(Boolean(dbPost), "Article verified in SQLite blog_posts table");
  assert(dbPost.title === "Neurobiology of Pranayama in the Mysore Tradition", "Title accurately saved in database");
  assert(dbPost.is_published === 1, "is_published is 1 (published)");

  // Check PUBLIC /api/blogs endpoint fetches the article from D1
  const publicListReq = new Request("https://www.bhuvanmapswellness.com/api/blogs", {
    method: "GET",
    headers: { "Origin": "https://www.bhuvanmapswellness.com" }
  });
  const publicListRes = await publicBlogsGet({ request: publicListReq, env: mockEnv });
  assert(publicListRes.status === 200, "Public GET /api/blogs returns 200 OK");
  const publicListData = await publicListRes.json();
  assert(publicListData.success === true, "Public blogs API response indicates success");
  const publicArticle = publicListData.articles.find(a => a.slug === "neurobiology-of-pranayama-mysore-tradition");
  assert(Boolean(publicArticle), "CMS created article is immediately returned in public /api/blogs articles list");
  assert(publicArticle?.author === "Bhuvan H L", "Public article has correct author attribution");
  assert(publicArticle?.category === "Pranayama &amp; Breath" || publicArticle?.category === "Pranayama & Breath", "Public article has correct category");

  // Check PUBLIC single article lookup: GET /api/blogs?slug=...
  const publicSingleReq = new Request("https://www.bhuvanmapswellness.com/api/blogs?slug=neurobiology-of-pranayama-mysore-tradition", {
    method: "GET",
    headers: { "Origin": "https://www.bhuvanmapswellness.com" }
  });
  const publicSingleRes = await publicBlogsGet({ request: publicSingleReq, env: mockEnv });
  assert(publicSingleRes.status === 200, "Public GET /api/blogs?slug=... returns 200 OK");
  const publicSingleData = await publicSingleRes.json();
  assert(publicSingleData.success === true && publicSingleData.article, "Returned single article payload successfully");
  assert(publicSingleData.source === "Cloudflare D1", "Single article source confirmed as 'Cloudflare D1'");
  assert(publicSingleData.article.content.includes("Bohr effect"), "Public article content matches full CMS body");

  // -------------------------------------------------------------------------
  // 7. BLOG CMS: UPDATE ARTICLE & VERIFY INSTANT PUBLIC REFLECTION
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 7: Blog CMS Update -> Public Reflection Flow ---");
  const blogUpdatePayload = {
    id: createdPostId,
    title: "Neurobiology of Mysore Pranayama: 2026 Clinical Evidence",
    content: "Updated clinical findings demonstrating a 15-fold increase in nasal nitric oxide and vagal tone enhancement through Kumbhaka.",
    excerpt: "Updated excerpt with latest clinical research on vagal stimulation.",
    tags: "Pranayama, Vagus Nerve, Nitric Oxide, Clinical Study",
    isPublished: true
  };

  const blogUpdateReq = new Request("https://www.bhuvanmapswellness.com/api/admin/blogs", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify(blogUpdatePayload)
  });

  const blogUpdateRes = await blogsPut({ request: blogUpdateReq, env: mockEnv, data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } } });
  assert(blogUpdateRes.status === 200, "PUT /api/admin/blogs returns 200 OK");

  // Verify SQLite row updated
  const updatedDbPost = sqliteDb.prepare("SELECT * FROM blog_posts WHERE id = ?").get(createdPostId);
  assert(updatedDbPost.title === "Neurobiology of Mysore Pranayama: 2026 Clinical Evidence", "Database title updated");

  // Verify Public API returns the updated article
  const updatedPublicReq = new Request("https://www.bhuvanmapswellness.com/api/blogs?slug=neurobiology-of-pranayama-mysore-tradition", {
    method: "GET",
    headers: { "Origin": "https://www.bhuvanmapswellness.com" }
  });
  const updatedPublicRes = await publicBlogsGet({ request: updatedPublicReq, env: mockEnv });
  const updatedPublicData = await updatedPublicRes.json();
  assert(updatedPublicData.article.title === "Neurobiology of Mysore Pranayama: 2026 Clinical Evidence", "Public API immediately reflects updated article title");
  assert(updatedPublicData.article.content.includes("15-fold increase"), "Public API immediately reflects updated body content");

  // -------------------------------------------------------------------------
  // 8. BLOG CMS: DELETE ARTICLE & VERIFY IMMEDIATE REMOVAL
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 8: Blog CMS Delete -> Public Removal Flow ---");
  const blogDeleteReq = new Request(`https://www.bhuvanmapswellness.com/api/admin/blogs?id=${createdPostId}`, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    }
  });
  const blogDeleteRes = await blogsDelete({ request: blogDeleteReq, env: mockEnv, data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } } });
  assert(blogDeleteRes.status === 200, "DELETE /api/admin/blogs returns 200 OK");

  // Verify deleted from SQLite
  const deletedCheck = sqliteDb.prepare("SELECT * FROM blog_posts WHERE id = ?").get(createdPostId);
  assert(!deletedCheck, "Article deleted from blog_posts database table");

  // Verify Public API no longer returns the deleted article
  const deletedPublicReq = new Request("https://www.bhuvanmapswellness.com/api/blogs?slug=neurobiology-of-pranayama-mysore-tradition", {
    method: "GET",
    headers: { "Origin": "https://www.bhuvanmapswellness.com" }
  });
  const deletedPublicRes = await publicBlogsGet({ request: deletedPublicReq, env: mockEnv });
  assert(deletedPublicRes.status === 404, "Public API correctly returns 404 Not Found for deleted article");

  // -------------------------------------------------------------------------
  // 9. COURSES CRUD & ENROLLMENT INTEGRATION
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 9: Courses Catalog & Enrollment Integration ---");
  const coursePayload = {
    id: "crs_foundation_morning",
    title: "Classical Hatha & Pranayama Awakening",
    slug: "classical-hatha-pranayama-awakening",
    description: "Daily live Mysore practice focusing on Sukshma Vyayama and conscious breath retention.",
    duration: "1 Month (20 Live Classes)",
    priceInr: 2000,
    capacity: 50,
    category: "Live Morning Batch",
    thumbnailUrl: "/images/classes/hatha.jpg",
    isPublished: true
  };

  const courseCreateReq = new Request("https://www.bhuvanmapswellness.com/api/admin/courses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify(coursePayload)
  });
  const courseCreateRes = await coursesPost({ request: courseCreateReq, env: mockEnv, data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } } });
  assert(courseCreateRes.status === 201, "POST /api/admin/courses creates course with 201 Created");
  const courseCreateData = await courseCreateRes.json();
  const createdCourseId = courseCreateData.id || "crs_foundation_morning";

  // Check course list
  const courseListReq = new Request("https://www.bhuvanmapswellness.com/api/admin/courses", {
    method: "GET",
    headers: { "Authorization": `Bearer ${adminToken}` }
  });
  const courseListRes = await coursesGet({ request: courseListReq, env: mockEnv });
  const courseListData = await courseListRes.json();
  assert(courseListData.courses.some(c => c.id === createdCourseId), "Created course returned in courses list");

  // Update course
  const courseUpdateReq = new Request("https://www.bhuvanmapswellness.com/api/admin/courses", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      id: createdCourseId,
      priceInr: 2500,
      capacity: 60
    })
  });
  const courseUpdateRes = await coursesPut({ request: courseUpdateReq, env: mockEnv, data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } } });
  assert(courseUpdateRes.status === 200, "PUT /api/admin/courses updates course pricing and capacity");

  const dbCourse = sqliteDb.prepare("SELECT * FROM courses WHERE id = ?").get(createdCourseId);
  assert(dbCourse.price_inr === 2500 && dbCourse.capacity === 60, "Database verified updated course price and capacity");

  // -------------------------------------------------------------------------
  // 10. STUDIO & GATEWAY SETTINGS MANAGEMENT
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 10: Studio & Payment Settings Management ---");
  const settingsReq = new Request("https://www.bhuvanmapswellness.com/api/admin/settings?key=payment", {
    method: "GET",
    headers: { "Authorization": `Bearer ${adminToken}` }
  });
  const settingsRes = await settingsGet({ request: settingsReq, env: mockEnv });
  assert(settingsRes.status === 200, "GET /api/admin/settings?key=payment returns 200 OK");

  // Update payment settings
  const settingsUpdateReq = new Request("https://www.bhuvanmapswellness.com/api/admin/settings", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "Origin": "https://www.bhuvanmapswellness.com",
      "X-Requested-With": "XMLHttpRequest"
    },
    body: JSON.stringify({
      key: "payment",
      value: {
        gateway: "YouPI-PG (Zero Fee UPI)",
        payeeVpa: "bhuvanhl2000-2@okhdfcbank",
        bankName: "Canara Bank",
        autoVerifyOcr: true
      }
    })
  });
  const settingsUpdateRes = await settingsPut({ request: settingsUpdateReq, env: mockEnv, data: { user: { email: "admin@bhuvanwellness.com", role: ROLES.SUPERADMIN } } });
  assert(settingsUpdateRes.status === 200, "PUT /api/admin/settings saves payment gateway config");

  const dbSetting = sqliteDb.prepare("SELECT * FROM settings WHERE key = 'payment'").get();
  assert(Boolean(dbSetting) && JSON.parse(dbSetting.value_json).payeeVpa === "bhuvanhl2000-2@okhdfcbank", "Payment settings successfully persisted in D1");

  // -------------------------------------------------------------------------
  // 11. DASHBOARD OVERVIEW ANALYTICS & KPIS
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 11: Real-Time Overview Metrics & KPIs ---");
  const overviewReq = new Request("https://www.bhuvanmapswellness.com/api/admin/overview", {
    method: "GET",
    headers: { "Authorization": `Bearer ${adminToken}` }
  });
  const overviewRes = await overviewGet({ request: overviewReq, env: mockEnv });
  assert(overviewRes.status === 200, "GET /api/admin/overview returns 200 OK");
  const overviewData = await overviewRes.json();
  assert(overviewData.success === true, "Overview API returns success true");
  assert(overviewData.source === "Cloudflare D1", "Overview source confirmed as 'Cloudflare D1'");
  assert(overviewData.kpis.totalStudents >= 1, "Overview KPIs reflect total students registered");
  assert(overviewData.kpis.totalRevenue >= 5000, "Overview KPIs accurately reflect registered revenue");

  // -------------------------------------------------------------------------
  // 12. ADMIN API CLIENT CONTRACT VALIDATION
  // -------------------------------------------------------------------------
  console.log("\n--- TEST GROUP 12: AdminAPI Client Interface Contract ---");
  const expectedMethods = [
    'getOverviewStats',
    'getStudents',
    'addStudent',
    'updateStudent',
    'deleteStudent',
    'getCourses',
    'updateCourse',
    'getVideos',
    'addVideo',
    'deleteVideo',
    'getPayments',
    'verifyPayment',
    'getInvoices',
    'createInvoice',
    'getBookings',
    'getCommunications',
    'getAutomations',
    'toggleAutomation',
    'getSettings',
    'updateSettings',
    'getBlogs',
    'saveBlog',
    'deleteBlog'
  ];

  for (const method of expectedMethods) {
    assert(typeof AdminAPI[method] === 'function', `AdminAPI exposes method: ${method}`);
  }

  // -------------------------------------------------------------------------
  // TEST SUMMARY
  // -------------------------------------------------------------------------
  console.log("\n=====================================================================");
  console.log(`TEST SUMMARY: ${passedCount} PASSED, ${failedCount} FAILED`);
  console.log("=====================================================================");

  if (failedCount > 0) {
    process.exit(1);
  }
}

runIntegrationSuite().catch(err => {
  console.error("Unhandled integration test suite error:", err);
  process.exit(1);
});
