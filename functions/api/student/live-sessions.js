/**
 * Cloudflare Pages Function: Student Live Sessions
 * Route: GET /api/student/live-sessions
 *
 * Returns upcoming/ongoing live classes only to students with an active
 * enrolment. The standing Google Meet room is included as a fallback when no
 * dated classes are scheduled.
 */

import { jsonResponse, handleOptions } from "../_utils.js";
import { resolveSession } from "./auth.js";

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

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
    const enrolment = await env.DB.prepare(
      `SELECT id FROM course_enrollments
       WHERE lower(student_email) = lower(?) AND status = 'active'
       LIMIT 1`
    )
      .bind(user.email)
      .first();

    if (!enrolment) {
      return jsonResponse(
        {
          success: false,
          error: "An active membership is required for live sessions.",
          code: "ENROLMENT_REQUIRED",
        },
        403,
        {},
        request
      );
    }

    // Studio schedule is IST (UTC+5:30).
    const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const today = istNow.toISOString().slice(0, 10);
    const nowTime = istNow.toISOString().slice(11, 16);

    const { results } = await env.DB.prepare(
      `SELECT id, title, instructor, schedule_date, start_time, end_time,
              google_meet_link, status
       FROM classes
       WHERE status IN ('scheduled', 'ongoing')
         AND (schedule_date > ? OR (schedule_date = ? AND end_time >= ?))
       ORDER BY schedule_date ASC, start_time ASC
       LIMIT 25`
    )
      .bind(today, today, nowTime)
      .all();

    const sessions = (results || []).map((session) => ({
      ...session,
      starts_at: session.schedule_date
        ? `${session.schedule_date}T${(session.start_time || "05:45").slice(0, 5)}:00+05:30`
        : null,
      meet_link:
        session.google_meet_link || "https://meet.google.com/qmv-bhuvan-yoga",
    }));

    if (sessions.length === 0) {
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

      sessions.push({
        id: "standing-room",
        title: "Daily Live Morning Practice",
        instructor: "Bhuvan H L",
        schedule_date: null,
        start_time: "05:45",
        end_time: "06:45",
        google_meet_link: meetLink,
        meet_link: meetLink,
        starts_at: null,
        status: "standing",
      });
    }

    return jsonResponse(
      { success: true, sessions, timezone: "Asia/Kolkata" },
      200,
      { "Cache-Control": "no-store, private" },
      request
    );
  } catch (err) {
    console.error("Live sessions error:", err);
    return jsonResponse(
      { success: false, error: "Failed to load live sessions." },
      500,
      {},
      request
    );
  }
}
