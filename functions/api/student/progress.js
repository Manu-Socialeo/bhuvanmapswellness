/**
 * Cloudflare Pages Function: Student Progress API
 * Route: /api/student/progress
 *
 * Endpoints:
 *   POST /api/student/progress?action=save      — Save watch position
 *   POST /api/student/progress?action=complete   — Mark lesson complete (idempotent)
 *
 * Security:
 *   - user_id always from session, never from client body
 *   - CSRF verification on POST
 *   - Rate limited
 */

import {
  jsonResponse,
  handleOptions,
  verifyCsrf,
  checkRateLimit,
  rateLimitResponse,
} from "../_utils.js";

import { resolveSession, lmsAudit, generateId } from "./auth.js";

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

// GET: progress summary for the authenticated student
export async function onRequestGet(context) {
  const { request, env } = context;

  const user = await resolveSession(request, env);
  if (!user) {
    return jsonResponse(
      { success: false, error: "Authentication required.", code: "AUTH_REQUIRED" },
      401,
      {},
      request
    );
  }

  try {
    const rows = await env.DB.prepare(
      `SELECT lp.lesson_id, lp.watch_position_seconds, lp.watch_percent,
              lp.is_completed, lp.completed_at, lp.last_watched_at,
              l.title, l.duration_seconds,
              m.title AS module_title, p.title AS programme_title, p.slug AS programme_slug
       FROM lesson_progress lp
       INNER JOIN lessons l ON l.id = lp.lesson_id
       INNER JOIN modules m ON m.id = l.module_id
       INNER JOIN programmes p ON p.id = m.programme_id
       WHERE lp.user_id = ?
         AND l.is_published = 1
         AND m.is_published = 1
         AND p.is_published = 1
       ORDER BY lp.last_watched_at DESC`
    )
      .bind(user.id)
      .all();

    const all = rows.results || [];
    const completed = all.filter((r) => r.is_completed === 1);
    const inProgress = all.filter((r) => r.is_completed !== 1 && r.watch_position_seconds > 0);

    const totalRow = await env.DB.prepare(
      `SELECT COUNT(*) AS total
       FROM lessons l
       INNER JOIN modules m ON m.id = l.module_id
       INNER JOIN programmes p ON p.id = m.programme_id
       INNER JOIN package_programmes pp ON pp.programme_id = p.id
       INNER JOIN course_enrollments ce ON ce.course_id = pp.course_id
       WHERE lower(ce.student_email) = lower(?)
         AND ce.status = 'active'
         AND l.is_published = 1
         AND m.is_published = 1
         AND p.is_published = 1`
    )
      .bind(user.email)
      .first();

    const total = totalRow?.total || 0;

    return jsonResponse(
      {
        success: true,
        completed_lessons: completed,
        in_progress: inProgress,
        last_watched: all[0] || null,
        stats: {
          completed: completed.length,
          total,
          in_progress: inProgress.length,
        },
        counts: {
          started: all.length,
          completed: completed.length,
          in_progress: inProgress.length,
          total,
        },
      },
      200,
      { "Cache-Control": "no-store, private" },
      request
    );
  } catch (err) {
    console.error("Progress summary error:", err);
    return jsonResponse(
      { success: false, error: "Failed to load progress." },
      500,
      {},
      request
    );
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;

  // CSRF
  const csrf = verifyCsrf(request);
  if (!csrf.valid) {
    return jsonResponse(
      { success: false, error: csrf.error },
      csrf.status || 403,
      {},
      request
    );
  }

  // Rate limit: 120 progress saves per minute (video heartbeat)
  const rl = checkRateLimit(request, env, {
    keyPrefix: "student_progress",
    limit: 120,
    windowSeconds: 60,
  });
  if (!rl.allowed) return rateLimitResponse(rl, request);

  // Authenticate
  const user = await resolveSession(request, env);
  if (!user) {
    return jsonResponse(
      { success: false, error: "Authentication required.", code: "AUTH_REQUIRED" },
      401,
      {},
      request
    );
  }

  const url = new URL(request.url);
  const action = url.searchParams.get("action") || "save";

  switch (action) {
    case "save":
      return handleSaveProgress(request, env, user);
    case "complete":
      return handleCompleteLesson(request, env, user);
    default:
      return jsonResponse(
        { success: false, error: "Unknown action. Use: save, complete" },
        400,
        {},
        request
      );
  }
}

// ── Save Watch Position ─────────────────────────────────────────────

async function handleSaveProgress(request, env, user) {
  const body = await request.json().catch(() => ({}));

  const lessonId = String(body.lesson_id || "").trim();
  const positionSeconds = parseInt(
    body.position_seconds ?? body.last_position_seconds,
    10
  );
  const percent = parseFloat(body.percent ?? body.progress_percent);

  // Validate
  if (!lessonId || lessonId.length > 60) {
    return jsonResponse(
      { success: false, error: "Valid lesson_id is required." },
      400,
      {},
      request
    );
  }

  if (isNaN(positionSeconds) || positionSeconds < 0 || positionSeconds > 86400) {
    return jsonResponse(
      { success: false, error: "position_seconds must be 0–86400." },
      400,
      {},
      request
    );
  }

  if (isNaN(percent) || percent < 0 || percent > 100) {
    return jsonResponse(
      { success: false, error: "percent must be 0–100." },
      400,
      {},
      request
    );
  }

  try {
    // Verify the lesson exists and student has access
    const hasAccess = await env.DB.prepare(`
      SELECT l.id
      FROM lessons l
      INNER JOIN modules m ON m.id = l.module_id
      INNER JOIN programmes p ON p.id = m.programme_id
      WHERE l.id = ?
        AND l.is_published = 1
        AND m.is_published = 1
        AND p.is_published = 1
        AND (
          l.is_free_preview = 1
          OR EXISTS (
            SELECT 1
            FROM package_programmes pp
            INNER JOIN course_enrollments ce ON ce.course_id = pp.course_id
            WHERE pp.programme_id = p.id
              AND lower(ce.student_email) = lower(?)
              AND ce.status = 'active'
          )
        )
      LIMIT 1
    `)
      .bind(lessonId, user.email)
      .first();

    if (!hasAccess) {
      return jsonResponse(
        { success: false, error: "Lesson not found or access denied." },
        403,
        {},
        request
      );
    }

    // Upsert progress (INSERT OR REPLACE on UNIQUE(user_id, lesson_id))
    // Check existing first to preserve is_completed if already set
    const existing = await env.DB.prepare(
      "SELECT id, is_completed, completed_at FROM lesson_progress WHERE user_id = ? AND lesson_id = ?"
    )
      .bind(user.id, lessonId)
      .first();

    const now = new Date().toISOString();

    const shouldComplete = percent >= 80.0 || body.is_completed === true || body.is_completed === 1;
    let isCompletedResult = false;

    if (existing) {
      const willBeCompleted = existing.is_completed === 1 || shouldComplete;
      isCompletedResult = Boolean(willBeCompleted);
      await env.DB.prepare(`
        UPDATE lesson_progress
        SET watch_position_seconds = ?,
            watch_percent = ?,
            is_completed = ?,
            completed_at = COALESCE(completed_at, ?),
            last_watched_at = ?
        WHERE id = ?
      `)
        .bind(
          positionSeconds,
          percent,
          willBeCompleted ? 1 : 0,
          shouldComplete ? now : null,
          now,
          existing.id
        )
        .run();
    } else {
      isCompletedResult = shouldComplete;
      const progressId = generateId("prg");
      await env.DB.prepare(`
        INSERT INTO lesson_progress
          (id, user_id, lesson_id, watch_position_seconds, watch_percent, is_completed, completed_at, last_watched_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
        .bind(
          progressId,
          user.id,
          lessonId,
          positionSeconds,
          percent,
          shouldComplete ? 1 : 0,
          shouldComplete ? now : null,
          now
        )
        .run();
    }

    return jsonResponse(
      { success: true, message: "Progress saved.", is_completed: isCompletedResult },
      200,
      {},
      request
    );
  } catch (err) {
    console.error("Save progress error:", err);
    return jsonResponse(
      { success: false, error: "Failed to save progress." },
      500,
      {},
      request
    );
  }
}

// ── Complete Lesson ─────────────────────────────────────────────────

async function handleCompleteLesson(request, env, user) {
  const body = await request.json().catch(() => ({}));
  const lessonId = String(body.lesson_id || "").trim();

  if (!lessonId || lessonId.length > 60) {
    return jsonResponse(
      { success: false, error: "Valid lesson_id is required." },
      400,
      {},
      request
    );
  }

  try {
    // Verify access
    const hasAccess = await env.DB.prepare(`
      SELECT l.id
      FROM lessons l
      INNER JOIN modules m ON m.id = l.module_id
      INNER JOIN programmes p ON p.id = m.programme_id
      WHERE l.id = ?
        AND l.is_published = 1
        AND m.is_published = 1
        AND p.is_published = 1
        AND (
          l.is_free_preview = 1
          OR EXISTS (
            SELECT 1
            FROM package_programmes pp
            INNER JOIN course_enrollments ce ON ce.course_id = pp.course_id
            WHERE pp.programme_id = p.id
              AND lower(ce.student_email) = lower(?)
              AND ce.status = 'active'
          )
        )
      LIMIT 1
    `)
      .bind(lessonId, user.email)
      .first();

    if (!hasAccess) {
      return jsonResponse(
        { success: false, error: "Lesson not found or access denied." },
        403,
        {},
        request
      );
    }

    const now = new Date().toISOString();
    const existing = await env.DB.prepare(
      "SELECT id, is_completed FROM lesson_progress WHERE user_id = ? AND lesson_id = ?"
    )
      .bind(user.id, lessonId)
      .first();

    if (existing) {
      if (existing.is_completed === 1) {
        // Idempotent — already complete
        return jsonResponse(
          { success: true, message: "Lesson already completed.", already_completed: true },
          200,
          {},
          request
        );
      }
      await env.DB.prepare(`
        UPDATE lesson_progress
        SET is_completed = 1, completed_at = ?, watch_percent = 100.0, last_watched_at = ?
        WHERE id = ?
      `)
        .bind(now, now, existing.id)
        .run();
    } else {
      const progressId = generateId("prg");
      await env.DB.prepare(`
        INSERT INTO lesson_progress (id, user_id, lesson_id, watch_percent, is_completed, completed_at, last_watched_at)
        VALUES (?, ?, ?, 100.0, 1, ?, ?)
      `)
        .bind(progressId, user.id, lessonId, now, now)
        .run();
    }

    await lmsAudit(
      env, user.id, "student", "LESSON_COMPLETED",
      "lessons", lessonId, { email: user.email }, null
    );

    return jsonResponse(
      { success: true, message: "Lesson marked complete.", completed_at: now },
      200,
      {},
      request
    );
  } catch (err) {
    console.error("Complete lesson error:", err);
    return jsonResponse(
      { success: false, error: "Failed to mark lesson complete." },
      500,
      {},
      request
    );
  }
}
