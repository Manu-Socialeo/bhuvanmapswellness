/**
 * Cloudflare Pages Function: Student Dashboard
 * Route: GET /api/student/dashboard
 *
 * Returns:
 *   - Student profile summary
 *   - Enrolled programmes with aggregate progress %
 *   - Last lesson watched
 *   - Upcoming live class (next scheduled class from `classes` table)
 *
 * Requires active student session (HttpOnly cookie).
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

  try {
    // 2. Get enrolled programmes via: users â†’ registrations â†’ course_enrollments â†’ package_programmes â†’ programmes
    //    OR directly: course_enrollments.student_email = user.email, status='active'
    const enrolledProgrammes = await env.DB.prepare(`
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

    const programmes = enrolledProgrammes.results || [];

    // 3. For each programme, calculate aggregate progress
    const programmesWithProgress = [];
    for (const prog of programmes) {
      const totalLessons = await env.DB.prepare(`
        SELECT COUNT(*) AS cnt
        FROM lessons l
        INNER JOIN modules m ON m.id = l.module_id
        WHERE m.programme_id = ?
          AND l.is_published = 1
          AND m.is_published = 1
      `)
        .bind(prog.id)
        .first();

      const completedLessons = await env.DB.prepare(`
        SELECT COUNT(*) AS cnt
        FROM lesson_progress lp
        INNER JOIN lessons l ON l.id = lp.lesson_id
        INNER JOIN modules m ON m.id = l.module_id
        WHERE m.programme_id = ?
          AND lp.user_id = ?
          AND lp.is_completed = 1
          AND l.is_published = 1
          AND m.is_published = 1
      `)
        .bind(prog.id, user.id)
        .first();

      const total = totalLessons?.cnt || 0;
      const completed = completedLessons?.cnt || 0;
      const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

      programmesWithProgress.push({
        id: prog.id,
        title: prog.title,
        slug: prog.slug,
        description: prog.description,
        discipline: prog.discipline,
        thumbnail_url: prog.thumbnail_url,
        total_lessons: total,
        completed_lessons: completed,
        progress_percent: progressPercent,
      });
    }

    // 4. Last lesson watched
    const lastWatched = await env.DB.prepare(`
      SELECT l.id AS lesson_id, l.title AS lesson_title,
             m.title AS module_title, p.title AS programme_title,
             p.slug AS programme_slug,
             lp.watch_position_seconds, lp.watch_percent, lp.is_completed,
             lp.last_watched_at
      FROM lesson_progress lp
      INNER JOIN lessons l ON l.id = lp.lesson_id
      INNER JOIN modules m ON m.id = l.module_id
      INNER JOIN programmes p ON p.id = m.programme_id
      WHERE lp.user_id = ?
      ORDER BY lp.last_watched_at DESC
      LIMIT 1
    `)
      .bind(user.id)
      .first();

    const overallTotals = await env.DB.prepare(`
      SELECT COUNT(*) AS total
      FROM lessons l
      INNER JOIN modules m ON m.id = l.module_id
      INNER JOIN programmes p ON p.id = m.programme_id
      INNER JOIN package_programmes pp ON pp.programme_id = p.id
      INNER JOIN course_enrollments ce ON ce.course_id = pp.course_id
      WHERE lower(ce.student_email) = lower(?)
        AND ce.status = 'active'
        AND l.is_published = 1
        AND m.is_published = 1
        AND p.is_published = 1
    `)
      .bind(user.email)
      .first();

    const overallCompleted = await env.DB.prepare(`
      SELECT COUNT(DISTINCT lp.lesson_id) AS completed
      FROM lesson_progress lp
      INNER JOIN lessons l ON l.id = lp.lesson_id
      INNER JOIN modules m ON m.id = l.module_id
      INNER JOIN programmes p ON p.id = m.programme_id
      INNER JOIN package_programmes pp ON pp.programme_id = p.id
      INNER JOIN course_enrollments ce ON ce.course_id = pp.course_id
      WHERE lower(ce.student_email) = lower(?)
        AND ce.status = 'active'
        AND lp.is_completed = 1
        AND l.is_published = 1
        AND m.is_published = 1
        AND p.is_published = 1
    `)
      .bind(user.email)
      .first();

    // 5. Upcoming live class. Studio schedule is IST (UTC+5:30).
    let upcomingClass = null;
    if (programmesWithProgress.length > 0) {
      const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
      const todayStr = istNow.toISOString().slice(0, 10); // YYYY-MM-DD
      const nowTime = istNow.toISOString().slice(11, 16); // HH:MM

      upcomingClass = await env.DB.prepare(`
        SELECT id, title, instructor, schedule_date, start_time, end_time,
               google_meet_link, status
        FROM classes
        WHERE status = 'scheduled'
          AND (schedule_date > ? OR (schedule_date = ? AND start_time >= ?))
        ORDER BY schedule_date ASC, start_time ASC
        LIMIT 1
      `)
        .bind(todayStr, todayStr, nowTime)
        .first();
    } else {
      // Eligible students see the studio's standing live room even when no
      // dated class row exists yet.
      const enrolment = await env.DB.prepare(
        `SELECT ce.id
         FROM course_enrollments ce
         WHERE lower(ce.student_email) = lower(?)
           AND ce.status = 'active'
         LIMIT 1`
      )
        .bind(user.email)
        .first();

      if (enrolment) {
        const settings = await env.DB.prepare(
          `SELECT key, value_json FROM settings WHERE key IN ('google_meet_link', 'meet_link')`
        ).all();
        const settingValue = (row) => {
          if (!row?.value_json) return "";
          try {
            const parsed = JSON.parse(row.value_json);
            return typeof parsed === "string" ? parsed : "";
          } catch {
            return row.value_json;
          }
        };
        const meetLink =
          settings.results?.map(settingValue).find(Boolean) ||
          "https://meet.google.com/qmv-bhuvan-yoga";
        upcomingClass = {
          id: null,
          title: "Daily Live Morning Practice",
          instructor: "Bhuvan H L",
          schedule_date: null,
          start_time: "05:45",
          end_time: "06:45",
          google_meet_link: meetLink,
          status: "standing",
        };
      }
    }

    const continueLesson =
      lastWatched && lastWatched.is_completed !== 1
        ? {
            lesson_id: lastWatched.lesson_id,
            lesson_title: lastWatched.lesson_title,
            module_title: lastWatched.module_title,
            programme_title: lastWatched.programme_title,
            programme_slug: lastWatched.programme_slug,
            watch_position_seconds: lastWatched.watch_position_seconds || 0,
            watch_percent: lastWatched.watch_percent || 0,
          }
        : null;

    const upcomingSession = upcomingClass
      ? {
          ...upcomingClass,
          starts_at: upcomingClass.schedule_date
            ? `${upcomingClass.schedule_date}T${(upcomingClass.start_time || "05:45").slice(0, 5)}:00+05:30`
            : null,
          meet_link:
            upcomingClass.google_meet_link ||
            "https://meet.google.com/qmv-bhuvan-yoga",
        }
      : null;

    const continueLearning = continueLesson
      ? {
          ...continueLesson,
          progress_percent: continueLesson.watch_percent || 0,
        }
      : null;

    return jsonResponse(
      {
        success: true,
        student: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          avatar_url: user.avatar_url,
        },
        programmes: programmesWithProgress,
        enrolled_programmes: programmesWithProgress,
        continue_lesson: continueLesson,
        continue_learning: continueLearning,
        last_watched: lastWatched || null,
        upcoming_class: upcomingClass,
        upcoming_session: upcomingSession,
        overall_progress: {
          completed: overallCompleted?.completed || 0,
          total: overallTotals?.total || 0,
        },
      },
      200,
      {},
      request
    );
  } catch (err) {
    console.error("Dashboard error:", err);
    return jsonResponse(
      { success: false, error: "Failed to load dashboard." },
      500,
      {},
      request
    );
  }
}
