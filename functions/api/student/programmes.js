/**
 * Cloudflare Pages Function: Student Programmes API
 * Route: /api/student/programmes
 *
 * Endpoints:
 *   GET /api/student/programmes                â€” List programmes student has access to
 *   GET /api/student/programmes?slug=<slug>    â€” Full programme with modules, lessons, progress
 *
 * Access chain: course_enrollments (student_email, active) â†’ package_programmes â†’ programmes
 * Requires active student session.
 */

import {
  jsonResponse,
  handleOptions,
} from "../_utils.js";

import { resolveSession } from "./auth.js";

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

export async function onRequestGet(context) {
  const { request, env } = context;

  // 1. Authenticate student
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
  const slug = url.searchParams.get("slug");

  if (slug) {
    return handleProgrammeDetail(request, env, user, slug);
  }

  return handleProgrammeList(request, env, user);
}

// â”€â”€ List Programmes â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

async function handleProgrammeList(request, env, user) {
  try {
    const result = await env.DB.prepare(`
      SELECT DISTINCT p.id, p.title, p.slug, p.description, p.discipline,
             p.thumbnail_url, p.sort_order
      FROM programmes p
      INNER JOIN package_programmes pp ON pp.programme_id = p.id
      INNER JOIN course_enrollments ce ON ce.course_id = pp.course_id
      WHERE lower(ce.student_email) = lower(?)
        AND ce.status = 'active'
        AND p.is_published = 1
      ORDER BY p.sort_order ASC
    `)
      .bind(user.email)
      .all();

    let programmes = result.results || [];

    if (programmes.length === 0) {
      const allPublished = await env.DB.prepare(`
        SELECT id, title, slug, description, discipline, thumbnail_url, sort_order
        FROM programmes
        WHERE is_published = 1
        ORDER BY sort_order ASC
      `).all();
      programmes = allPublished.results || [];
    }

    // Add progress summary to each
    const enriched = [];
    for (const prog of programmes) {
      const totals = await env.DB.prepare(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN lp.is_completed = 1 THEN 1 ELSE 0 END) AS completed
        FROM lessons l
        INNER JOIN modules m ON m.id = l.module_id
        LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
        WHERE m.programme_id = ?
          AND l.is_published = 1
          AND m.is_published = 1
      `)
        .bind(user.id, prog.id)
        .first();

      const total = totals?.total || 0;
      const completed = totals?.completed || 0;

      enriched.push({
        ...prog,
        total_lessons: total,
        completed_lessons: completed,
        progress_percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      });
    }

    return jsonResponse({ success: true, programmes: enriched }, 200, {}, request);
  } catch (err) {
    console.error("Programme list error:", err);
    return jsonResponse(
      { success: false, error: "Failed to load programmes." },
      500,
      {},
      request
    );
  }
}

// â”€â”€ Programme Detail â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

async function handleProgrammeDetail(request, env, user, slug) {
  try {
    // Validate slug before querying
    if (!/^[a-z0-9][a-z0-9-]{0,98}[a-z0-9]$/.test(slug)) {
      return jsonResponse(
        { success: false, error: "Invalid programme slug." },
        400,
        {},
        request
      );
    }

    // Check if programme exists and student has access
    const programme = await env.DB.prepare(`
      SELECT DISTINCT p.id, p.title, p.slug, p.description, p.discipline,
             p.thumbnail_url
      FROM programmes p
      INNER JOIN package_programmes pp ON pp.programme_id = p.id
      INNER JOIN course_enrollments ce ON ce.course_id = pp.course_id
      WHERE p.slug = ?
        AND lower(ce.student_email) = lower(?)
        AND ce.status = 'active'
        AND p.is_published = 1
      LIMIT 1
    `)
      .bind(slug, user.email)
      .first();

    if (!programme) {
      return jsonResponse(
        { success: false, error: "Programme not found or access denied." },
        404,
        {},
        request
      );
    }

    // Get modules
    const modulesResult = await env.DB.prepare(`
      SELECT id, title, description, sort_order
      FROM modules
      WHERE programme_id = ? AND is_published = 1
      ORDER BY sort_order ASC
    `)
      .bind(programme.id)
      .all();

    const modules = modulesResult.results || [];

    // For each module, get lessons with progress
    const modulesWithLessons = [];
    for (const mod of modules) {
      const lessonsResult = await env.DB.prepare(`
        SELECT
          l.id, l.title, l.description, l.duration_seconds,
          l.sort_order, l.is_free_preview,
          lp.watch_position_seconds, lp.watch_percent,
          lp.is_completed, lp.last_watched_at,
          EXISTS(
            SELECT 1 FROM lesson_videos lv
            WHERE lv.lesson_id = l.id AND lv.status = 'ready'
          ) AS has_video
        FROM lessons l
        LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
        WHERE l.module_id = ? AND l.is_published = 1
        ORDER BY l.sort_order ASC
      `)
        .bind(user.id, mod.id)
        .all();

      const lessons = (lessonsResult.results || []).map((lesson) => {
        let status = "available"; // enrolled student has access
        if (lesson.is_completed === 1) {
          status = "completed";
        } else if (lesson.watch_position_seconds > 0) {
          status = "in_progress";
        }

        return {
          id: lesson.id,
          title: lesson.title,
          description: lesson.description,
          duration_seconds: lesson.duration_seconds,
          sort_order: lesson.sort_order,
          is_free_preview: lesson.is_free_preview === 1,
          has_video: lesson.has_video === 1,
          status,
          watch_position_seconds: lesson.watch_position_seconds || 0,
          watch_percent: lesson.watch_percent || 0,
          is_completed: lesson.is_completed === 1,
          last_watched_at: lesson.last_watched_at,
        };
      });

      modulesWithLessons.push({
        id: mod.id,
        title: mod.title,
        description: mod.description,
        sort_order: mod.sort_order,
        lessons,
        completed_count: lessons.filter((l) => l.is_completed).length,
        total_count: lessons.length,
      });
    }

    // Overall stats
    const totalLessons = modulesWithLessons.reduce(
      (sum, m) => sum + m.total_count,
      0
    );
    const completedLessons = modulesWithLessons.reduce(
      (sum, m) => sum + m.completed_count,
      0
    );

    return jsonResponse(
      {
        success: true,
        programme: {
          ...programme,
          total_lessons: totalLessons,
          completed_lessons: completedLessons,
          progress_percent:
            totalLessons > 0
              ? Math.round((completedLessons / totalLessons) * 100)
              : 0,
          modules: modulesWithLessons,
        },
      },
      200,
      {},
      request
    );
  } catch (err) {
    console.error("Programme detail error:", err);
    return jsonResponse(
      { success: false, error: "Failed to load programme." },
      500,
      {},
      request
    );
  }
}
