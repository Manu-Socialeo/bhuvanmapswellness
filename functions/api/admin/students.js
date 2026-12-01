/**
 * Cloudflare Worker / Pages Function: Admin Students & Registrations Management (CRUD)
 * Route: /api/admin/students
 */

import {
  jsonResponse,
  handleOptions,
  logAudit,
  hasRole,
  ROLES,
  validateRegistrationInput,
  sanitizeString,
  containsXss,
  validateColumnWhitelist,
  WHITELIST_REGISTRATIONS_COLUMNS,
} from "../_utils.js";
import { findOrProvisionUser } from "../student/auth.js";

async function syncStudentEntitlement(env, registrationId) {
  const reg = await env.DB.prepare(
    "SELECT id, email, plan_id, plan_name, amount, status FROM registrations WHERE id = ? LIMIT 1"
  )
    .bind(registrationId)
    .first();
  if (!reg) return;

  const courseRow = await env.DB.prepare(
    "SELECT id FROM courses WHERE id = ? OR slug = ? LIMIT 1"
  )
    .bind(reg.plan_id, reg.plan_id)
    .first();
  const courseId = courseRow?.id;

  if (!courseId) return;

  const enrolmentStatus =
    reg.status === "verified" || reg.status === "active"
      ? "active"
      : reg.status === "pending"
      ? "pending"
      : reg.status === "expired"
      ? "expired"
      : "cancelled";

  const existing = await env.DB.prepare(
    `SELECT id FROM course_enrollments
     WHERE lower(student_email) = lower(?) AND course_id = ?
     ORDER BY created_at DESC LIMIT 1`
  )
    .bind(reg.email, courseId)
    .first();

  if (existing) {
    await env.DB.prepare(
      "UPDATE course_enrollments SET status = ?, plan_amount = ? WHERE id = ?"
    )
      .bind(enrolmentStatus, parseFloat(reg.amount) || 0, existing.id)
      .run();
  } else {
    const enrollId = "enr_" + crypto.randomUUID().slice(0, 12);
    await env.DB.prepare(
      `INSERT INTO course_enrollments (id, course_id, student_id, student_email, plan_amount, status)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(enrollId, courseId, reg.id, reg.email, parseFloat(reg.amount) || 0, enrolmentStatus)
      .run();
  }

  if (enrolmentStatus === "active") {
    await findOrProvisionUser(env, reg.email).catch(() => null);
  }
}

export async function onRequestOptions() {
  return handleOptions();
}

/**
 * GET: List all students / registrations with search, filter, pagination
 */
export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const search = (url.searchParams.get("search") || "").trim().toLowerCase();
  const statusFilter = url.searchParams.get("status") || "all";
  const planFilter = url.searchParams.get("plan") || "all";
  const limit = parseInt(url.searchParams.get("limit") || "50", 10);
  const offset = parseInt(url.searchParams.get("offset") || "0", 10);

  try {
    let students = [];
    let total = 0;

    if (env.DB) {
      try {
        let whereClauses = [];
        let params = [];

        if (statusFilter && statusFilter !== "all") {
          whereClauses.push("status = ?");
          params.push(statusFilter);
        }

        if (planFilter && planFilter !== "all") {
          whereClauses.push("plan_id = ?");
          params.push(planFilter);
        }

        if (search) {
          whereClauses.push("(LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR whatsapp LIKE ? OR utr_number LIKE ?)");
          const s = `%${search}%`;
          params.push(s, s, s, s);
        }

        const whereSql = whereClauses.length > 0 ? "WHERE " + whereClauses.join(" AND ") : "";

        const countRes = await env.DB.prepare(`SELECT COUNT(*) as cnt FROM registrations ${whereSql}`).bind(...params).first();
        total = countRes?.cnt || 0;

        const { results } = await env.DB.prepare(`
          SELECT 
            id, user_id, full_name, email, age, weight, gender, experience_level,
            whatsapp, goal, plan_id, plan_name, amount, currency,
            utr_number, screenshot_r2_key, status, google_meet_added, created_at
          FROM registrations
          ${whereSql}
          ORDER BY created_at DESC
          LIMIT ? OFFSET ?
        `).bind(...params, limit, offset).all();

        // Fetch LMS users, student_profiles, lesson_progress, and course_enrollments to enrich every student
        const lmsUsersMap = new Map();
        const lmsProfilesMap = new Map();
        const progressMap = new Map();
        const enrollmentsMap = new Map();

        try {
          const { results: uRows } = await env.DB.prepare(
            "SELECT id, email, full_name, whatsapp, role, avatar_url, created_at FROM users"
          ).all();
          for (const u of (uRows || [])) {
            lmsUsersMap.set(u.email.toLowerCase(), u);
          }
        } catch {}

        try {
          const { results: pRows } = await env.DB.prepare(
            "SELECT user_id, full_name, gender, dob, height, weight, max_heart_rate, weight_logs, preferences, updated_at FROM student_profiles"
          ).all();
          for (const p of (pRows || [])) {
            lmsProfilesMap.set(p.user_id, p);
          }
        } catch {}

        try {
          const { results: lpRows } = await env.DB.prepare(
            "SELECT user_id, COUNT(*) as completed_count, MAX(last_watched_at) as last_watched FROM lesson_progress WHERE is_completed = 1 GROUP BY user_id"
          ).all();
          for (const lp of (lpRows || [])) {
            progressMap.set(lp.user_id, { count: lp.completed_count || 0, lastWatched: lp.last_watched });
          }
        } catch {}

        try {
          const { results: ceRows } = await env.DB.prepare(
            "SELECT lower(student_email) as email, course_id, status FROM course_enrollments WHERE status = 'active'"
          ).all();
          for (const ce of (ceRows || [])) {
            if (!enrollmentsMap.has(ce.email)) enrollmentsMap.set(ce.email, []);
            enrollmentsMap.get(ce.email).push(ce.course_id);
          }
        } catch {}

        const seenEmails = new Set();

        if (results && results.length > 0) {
          students = results.map(s => {
            const emailKey = (s.email || "").toLowerCase();
            seenEmails.add(emailKey);
            const lmsUser = lmsUsersMap.get(emailKey);
            const uid = s.user_id || lmsUser?.id || null;
            const profile = uid ? lmsProfilesMap.get(uid) : null;
            const prog = uid ? progressMap.get(uid) : null;
            let weightLogs = [];
            let preferences = null;
            try { if (profile?.weight_logs) weightLogs = JSON.parse(profile.weight_logs); } catch {}
            try { if (profile?.preferences) preferences = JSON.parse(profile.preferences); } catch {}

            return {
              id: s.id,
              lmsUserId: uid,
              fullName: profile?.full_name || lmsUser?.full_name || s.full_name,
              email: s.email,
              age: s.age,
              weight: profile?.weight ? (parseFloat(profile.weight) || s.weight) : s.weight,
              weightDisplay: profile?.weight || (s.weight ? `${s.weight} kg` : "—"),
              gender: profile?.gender || s.gender,
              dob: profile?.dob || (s.age ? `${s.age} yrs` : "Not specified"),
              height: profile?.height || "Not specified",
              maxHeartRate: profile?.max_heart_rate || "Not specified",
              weightLogs,
              preferences,
              avatarUrl: lmsUser?.avatar_url || null,
              completedLessons: prog?.count || 0,
              lastLmsActivity: profile?.updated_at || prog?.lastWatched || null,
              enrolledCourses: enrollmentsMap.get(emailKey) || [],
              experienceLevel: s.experience_level,
              whatsapp: lmsUser?.whatsapp || s.whatsapp,
              goal: s.goal,
              planId: s.plan_id,
              planName: s.plan_name,
              amount: s.amount,
              currency: s.currency || "INR",
              utrNumber: s.utr_number || "—",
              screenshotR2Key: s.screenshot_r2_key,
              status: s.status,
              googleMeetAdded: Boolean(s.google_meet_added),
              createdAt: s.created_at,
              source: "registration",
            };
          });
        }

        // Also include LMS-only students (users in `users` without a `registrations` row)
        if (offset === 0 && (planFilter === "all" || !planFilter)) {
          for (const [emailKey, u] of lmsUsersMap.entries()) {
            if (seenEmails.has(emailKey)) continue;
            if (u.role && u.role !== "member") continue;
            const profile = lmsProfilesMap.get(u.id);
            const prog = progressMap.get(u.id);
            const displayName = profile?.full_name || u.full_name || emailKey.split("@")[0];
            if (search) {
              const hay = `${displayName} ${emailKey} ${u.whatsapp || ""}`.toLowerCase();
              if (!hay.includes(search)) continue;
            }
            if (statusFilter !== "all" && statusFilter !== "active" && statusFilter !== "verified") continue;

            let weightLogs = [];
            let preferences = null;
            try { if (profile?.weight_logs) weightLogs = JSON.parse(profile.weight_logs); } catch {}
            try { if (profile?.preferences) preferences = JSON.parse(profile.preferences); } catch {}

            students.push({
              id: u.id,
              lmsUserId: u.id,
              fullName: displayName,
              email: u.email,
              age: 28,
              weight: profile?.weight ? (parseFloat(profile.weight) || 60) : 60,
              weightDisplay: profile?.weight || "Not specified",
              gender: profile?.gender || "Not specified",
              dob: profile?.dob || "Not specified",
              height: profile?.height || "Not specified",
              maxHeartRate: profile?.max_heart_rate || "Not specified",
              weightLogs,
              preferences,
              avatarUrl: u.avatar_url || null,
              completedLessons: prog?.count || 0,
              lastLmsActivity: profile?.updated_at || prog?.lastWatched || u.created_at,
              enrolledCourses: enrollmentsMap.get(emailKey) || [],
              experienceLevel: "All Levels",
              whatsapp: u.whatsapp || "Not linked",
              goal: "LMS Portal Practitioner",
              planId: "lms-portal",
              planName: "LMS Portal Access",
              amount: "0",
              currency: "INR",
              utrNumber: "LMS-DIRECT",
              screenshotR2Key: null,
              status: "active",
              googleMeetAdded: false,
              createdAt: u.created_at,
              source: "lms",
            });
            total += 1;
          }
        }
      } catch (dbErr) {
        console.warn("DB query failed in students GET:", dbErr.message);
      }
    }

    // Realistic Edge Fallback Data
    if (students.length === 0 && (!env.DB || total === 0)) {
      const fallbackList = [
        {
          id: "reg_001",
          fullName: "Aditi Rao",
          email: "aditi.rao@gmail.com",
          age: 28,
          weight: 58,
          gender: "Female",
          experienceLevel: "Beginner",
          whatsapp: "+919845012345",
          goal: "Posture correction, flexibility, and daily work stress relief.",
          planId: "3-month",
          planName: "3 MONTHS (50% OFF)",
          amount: "5000",
          currency: "INR",
          utrNumber: "411209384721",
          screenshotR2Key: "payments/reg_001_proof.jpg",
          status: "verified",
          googleMeetAdded: true,
          createdAt: "2026-11-05T06:30:00Z",
        },
        {
          id: "reg_002",
          fullName: "Vikram Malhotra",
          email: "vikram.m@techcorp.in",
          age: 36,
          weight: 76,
          gender: "Male",
          experienceLevel: "Intermediate",
          whatsapp: "+919886098765",
          goal: "Weight management, core strengthening, and morning routine consistency.",
          planId: "6-month",
          planName: "6 MONTHS (50% OFF)",
          amount: "8000",
          currency: "INR",
          utrNumber: "411209887123",
          screenshotR2Key: "payments/reg_002_gpay.jpg",
          status: "verified",
          googleMeetAdded: true,
          createdAt: "2026-11-04T07:15:00Z",
        },
        {
          id: "reg_003",
          fullName: "Priya Sundaram",
          email: "priya.sundaram@hotmail.com",
          age: 32,
          weight: 62,
          gender: "Female",
          experienceLevel: "Beginner",
          whatsapp: "+919731234567",
          goal: "Sleep disturbance, hormonal balance, and deep relaxation.",
          planId: "1-month",
          planName: "1 MONTH (50% OFF)",
          amount: "2000",
          currency: "INR",
          utrNumber: "411210049281",
          screenshotR2Key: "payments/reg_003_paytm.jpg",
          status: "pending",
          googleMeetAdded: false,
          createdAt: "2026-11-05T18:45:00Z",
        },
        {
          id: "reg_004",
          fullName: "Rahul Deshmukh",
          email: "rahul.desh@gmail.com",
          age: 41,
          weight: 82,
          gender: "Male",
          experienceLevel: "Beginner",
          whatsapp: "+919945112233",
          goal: "Lower back decompression from 10hr desk sitting.",
          planId: "3-month",
          planName: "3 MONTHS (50% OFF)",
          amount: "5000",
          currency: "INR",
          utrNumber: "411210398471",
          screenshotR2Key: "payments/reg_004_phonepe.jpg",
          status: "pending",
          googleMeetAdded: false,
          createdAt: "2026-11-05T19:10:00Z",
        },
        {
          id: "reg_005",
          fullName: "Sneha Nair",
          email: "sneha.nair@outlook.com",
          age: 26,
          weight: 54,
          gender: "Female",
          experienceLevel: "Intermediate",
          whatsapp: "+919844055667",
          goal: "Ashtanga flow, pranayama breath control, and skin vitality.",
          planId: "6-month",
          planName: "6 MONTHS (50% OFF)",
          amount: "8000",
          currency: "INR",
          utrNumber: "411198734912",
          screenshotR2Key: "payments/reg_005_bank.jpg",
          status: "verified",
          googleMeetAdded: true,
          createdAt: "2026-11-03T11:20:00Z",
        }
      ];

      students = fallbackList.filter(s => {
        if (statusFilter !== "all" && s.status !== statusFilter) return false;
        if (planFilter !== "all" && s.planId !== planFilter) return false;
        if (search) {
          const combined = `${s.fullName} ${s.email} ${s.whatsapp} ${s.utrNumber}`.toLowerCase();
          if (!combined.includes(search)) return false;
        }
        return true;
      });
      total = students.length;
    }

    return jsonResponse({
      success: true,
      students,
      total,
      limit,
      offset,
      source: env.DB && total > 0 ? "Cloudflare D1" : "Edge Fallback",
    });

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

/**
 * POST: Manually create a new student / enrollment
 */
export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const rawData = await request.json().catch(() => null);
    if (!rawData) {
      return jsonResponse({ success: false, error: "Valid JSON payload required." }, 400);
    }

    // Strict schema validation & sanitization (Item 7 & Item 8)
    const validation = validateRegistrationInput(rawData);
    if (!validation.valid) {
      return jsonResponse({ success: false, error: "Validation failed.", details: validation.errors }, 400);
    }

    const {
      fullName,
      email,
      whatsapp,
      age,
      weight,
      gender,
      experienceLevel,
      goal,
      planId,
      planName,
      amount,
      currency,
      utrNumber
    } = validation.sanitized;

    const id = "reg_" + crypto.randomUUID().slice(0, 16);
    const status = rawData.status === "pending" ? "pending" : "verified";
    const googleMeetAdded = rawData.googleMeetAdded !== undefined ? Boolean(rawData.googleMeetAdded) : true;

    if (env.DB) {
      await env.DB.prepare(`
        INSERT INTO registrations (
          id, full_name, email, age, weight, gender, experience_level,
          whatsapp, goal, plan_id, plan_name, amount, currency,
          utr_number, status, google_meet_added
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id,
        fullName,
        email,
        age,
        weight,
        gender,
        experienceLevel,
        whatsapp,
        goal,
        planId,
        planName,
        amount,
        currency,
        utrNumber || "",
        status,
        googleMeetAdded ? 1 : 0
      ).run();

      // Automatically create course enrollment if table exists
      try {
        const enrollId = "enr_" + crypto.randomUUID().slice(0, 12);
        const courseId = planId === "1-month" ? "crs_1month" : (planId === "6-month" ? "crs_6month" : "crs_3month");
        await env.DB.prepare(`
          INSERT INTO course_enrollments (id, course_id, student_id, student_email, plan_amount, status)
          VALUES (?, ?, ?, ?, ?, ?)
        `).bind(enrollId, courseId, id, email, parseFloat(amount) || 5000, status === "verified" ? "active" : "pending").run();
      } catch (enrErr) {
        console.warn("Auto enrollment record skipped:", enrErr.message);
      }
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "CREATE", "registrations", { id, email, planId });

    return jsonResponse({
      success: true,
      id,
      message: "Student registration created successfully.",
      student: { id, fullName, email, whatsapp, planId, status },
    }, 201);

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

/**
 * PUT / PATCH: Update student status or details
 */
export async function onRequestPut(context) {
  const { request, env } = context;

  try {
    const data = await request.json().catch(() => null);
    if (!data) {
      return jsonResponse({ success: false, error: "Valid JSON payload required." }, 400);
    }

    const url = new URL(request.url);
    const id = data.id || url.searchParams.get("id");
    const { status, googleMeetAdded, utrNumber, planName, planId, amount, fullName, email, whatsapp, gender, weight, dob, height, maxHeartRate } = data;

    if (!id || typeof id !== "string" || !/^[a-zA-Z0-9_\-]{3,60}$/.test(id)) {
      return jsonResponse({ success: false, error: "Valid student registration ID is required." }, 400);
    }

    const isLmsUserId = id.startsWith("usr_");

    if (env.DB) {
      if (!isLmsUserId) {
        const updates = [];
        const params = [];
        const updatedCols = [];

        if (status !== undefined) {
          const cleanStatus = String(status).trim().toLowerCase();
          if (["pending", "verified", "active", "expired", "rejected"].includes(cleanStatus)) {
            updates.push("status = ?");
            params.push(cleanStatus);
            updatedCols.push("status");
          }
        }
        if (googleMeetAdded !== undefined) {
          updates.push("google_meet_added = ?");
          params.push(googleMeetAdded ? 1 : 0);
          updatedCols.push("google_meet_added");
        }
        if (utrNumber !== undefined) {
          const cleanUtr = String(utrNumber).trim().slice(0, 35);
          if (containsXss(cleanUtr)) {
            return jsonResponse({ success: false, error: "Invalid UTR reference characters." }, 400);
          }
          updates.push("utr_number = ?");
          params.push(cleanUtr);
          updatedCols.push("utr_number");
        }
        if (planName !== undefined) {
          updates.push("plan_name = ?");
          params.push(sanitizeString(planName, 100));
          updatedCols.push("plan_name");
        }
        if (planId !== undefined) {
          updates.push("plan_id = ?");
          params.push(sanitizeString(planId, 50));
          updatedCols.push("plan_id");
        }
        if (amount !== undefined) {
          const cleanAmt = parseFloat(String(amount).replace(/[^0-9.]/g, '')) || 0;
          updates.push("amount = ?");
          params.push(String(cleanAmt));
          updatedCols.push("amount");
        }
        if (fullName !== undefined) {
          if (containsXss(fullName)) {
            return jsonResponse({ success: false, error: "Student name contains invalid script patterns." }, 400);
          }
          updates.push("full_name = ?");
          params.push(sanitizeString(fullName, 100));
          updatedCols.push("full_name");
        }
        if (email !== undefined) {
          const cleanEmail = String(email).trim().toLowerCase().slice(0, 255);
          updates.push("email = ?");
          params.push(cleanEmail);
          updatedCols.push("email");
        }
        if (whatsapp !== undefined) {
          const cleanPhone = String(whatsapp).replace(/[^\d+]/g, "").slice(0, 25);
          updates.push("whatsapp = ?");
          params.push(cleanPhone);
          updatedCols.push("whatsapp");
        }

        if (updates.length > 0) {
          validateColumnWhitelist(updatedCols, WHITELIST_REGISTRATIONS_COLUMNS);
          params.push(id);
          await env.DB.prepare(`
            UPDATE registrations
            SET ${updates.join(", ")}
            WHERE id = ?
          `).bind(...params).run();
        }
      }

      // Sync changes to LMS `users` & `student_profiles` tables
      try {
        let targetUserId = isLmsUserId ? id : null;
        if (!targetUserId) {
          const regRow = await env.DB.prepare("SELECT user_id, email FROM registrations WHERE id = ? LIMIT 1").bind(id).first();
          if (regRow?.user_id) {
            targetUserId = regRow.user_id;
          } else if (regRow?.email) {
            const uRow = await env.DB.prepare("SELECT id FROM users WHERE lower(email) = lower(?) LIMIT 1").bind(regRow.email).first();
            targetUserId = uRow?.id || null;
          }
        }

        if (targetUserId) {
          if (fullName !== undefined || whatsapp !== undefined) {
            const uUpdates = [];
            const uParams = [];
            if (fullName !== undefined && !containsXss(fullName)) {
              uUpdates.push("full_name = ?");
              uParams.push(sanitizeString(fullName, 100));
            }
            if (whatsapp !== undefined) {
              uUpdates.push("whatsapp = ?");
              uParams.push(String(whatsapp).replace(/[^\d+]/g, "").slice(0, 25));
            }
            if (uUpdates.length > 0) {
              uParams.push(targetUserId);
              await env.DB.prepare(`UPDATE users SET ${uUpdates.join(", ")} WHERE id = ?`).bind(...uParams).run();
            }
          }

          if (fullName !== undefined || gender !== undefined || weight !== undefined || dob !== undefined || height !== undefined || maxHeartRate !== undefined) {
            await env.DB.prepare(`
              INSERT INTO student_profiles (user_id, full_name, gender, dob, height, weight, max_heart_rate, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
              ON CONFLICT(user_id) DO UPDATE SET
                full_name = COALESCE(excluded.full_name, student_profiles.full_name),
                gender = COALESCE(excluded.gender, student_profiles.gender),
                dob = COALESCE(excluded.dob, student_profiles.dob),
                height = COALESCE(excluded.height, student_profiles.height),
                weight = COALESCE(excluded.weight, student_profiles.weight),
                max_heart_rate = COALESCE(excluded.max_heart_rate, student_profiles.max_heart_rate),
                updated_at = CURRENT_TIMESTAMP
            `).bind(
              targetUserId,
              fullName !== undefined ? sanitizeString(fullName, 100) : null,
              gender !== undefined ? String(gender).slice(0, 30) : null,
              dob !== undefined ? String(dob).slice(0, 40) : null,
              height !== undefined ? String(height).slice(0, 30) : null,
              weight !== undefined ? String(weight).slice(0, 30) : null,
              maxHeartRate !== undefined ? String(maxHeartRate).slice(0, 30) : null
            ).run();
          }
        }
      } catch (lmsSyncErr) {
        console.warn("Admin->LMS profile sync warning (non-fatal):", lmsSyncErr.message);
      }
    }

    // Keep LMS entitlement aligned whenever a student's status or plan changes.
    if (!isLmsUserId && (status !== undefined || planId !== undefined)) {
      await syncStudentEntitlement(env, id).catch((syncErr) =>
        console.warn("Student entitlement sync skipped:", syncErr.message)
      );
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "UPDATE", "registrations", { id, status, googleMeetAdded });

    return jsonResponse({
      success: true,
      id,
      message: "Student record updated successfully.",
    });

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

/**
 * DELETE: Remove registration
 */
export async function onRequestDelete(context) {
  const { request, env } = context;

  // Verify role: at least admin required to delete records
  if (context.data?.user && !hasRole(context.data.user.role, ROLES.ADMIN)) {
    return jsonResponse({
      success: false,
      error: "Forbidden: Admin privileges required to delete records."
    }, 403, {}, request);
  }

  try {
    const url = new URL(request.url);
    let id = url.searchParams.get("id");
    if (!id) {
      const body = await request.json().catch(() => null);
      if (body && body.id) id = body.id;
    }

    if (!id || typeof id !== "string" || !/^[a-zA-Z0-9_\-]{3,60}$/.test(id)) {
      return jsonResponse({ success: false, error: "Valid registration ID parameter is required." }, 400, {}, request);
    }

    if (env.DB) {
      if (id.startsWith("usr_")) {
        await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(id).run();
      } else {
        await env.DB.prepare("DELETE FROM registrations WHERE id = ?").bind(id).run();
      }
    }

    const userEmail = context.data?.user?.email || "admin";
    await logAudit(env, userEmail, "DELETE", "registrations", { id });

    return jsonResponse({
      success: true,
      message: `Registration ${id} deleted successfully.`,
    }, 200, {}, request);

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}
