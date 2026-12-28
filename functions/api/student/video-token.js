/**
 * Cloudflare Pages Function: Student Lesson Playback Authorisation
 * Route: GET /api/student/video-token?lesson_id=X
 *
 * Issues a short-lived HMAC-SHA256 token (15 minutes) bound to:
 *   lesson_id + student user_id + expiry
 *
 * Requirements:
 *   - Active student session
 *   - Published lesson/module/programme
 *   - A ready video asset attached to the lesson
 *   - Active enrolment for the lesson's programme unless it is a free preview
 */

import { jsonResponse, handleOptions, getClientIp } from "../_utils.js";
import { resolveSession, lmsAudit } from "./auth.js";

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

  const url = new URL(request.url);
  const lessonId = url.searchParams.get("lesson_id");

  if (!lessonId || !/^[a-zA-Z0-9_-]{3,60}$/.test(lessonId)) {
    return jsonResponse(
      { success: false, error: "Valid lesson_id query parameter is required." },
      400,
      {},
      request
    );
  }

  try {
    const lesson = await env.DB.prepare(
      `SELECT l.id, l.title, l.description, l.duration_seconds,
              l.is_free_preview, l.transcript,
              m.title AS module_title, p.title AS programme_title,
              p.slug AS programme_slug,
              lv.id AS video_id, lv.r2_object_key, lv.mime_type,
              lv.duration_seconds AS video_duration_seconds
       FROM lessons l
       INNER JOIN modules m ON m.id = l.module_id
       INNER JOIN programmes p ON p.id = m.programme_id
       LEFT JOIN lesson_videos lv ON lv.lesson_id = l.id AND lv.status = 'ready'
       WHERE l.id = ?
         AND l.is_published = 1
         AND m.is_published = 1
         AND p.is_published = 1
       ORDER BY lv.created_at DESC
       LIMIT 1`
    )
      .bind(lessonId)
      .first();

    if (!lesson) {
      return jsonResponse(
        { success: false, error: "Lesson not found or not available." },
        404,
        {},
        request
      );
    }

    if (!lesson.r2_object_key) {
      return jsonResponse(
        {
          success: false,
          error: "This lesson video is still being prepared.",
          code: "VIDEO_NOT_READY",
        },
        409,
        {},
        request
      );
    }

    if (lesson.is_free_preview !== 1) {
      const enrolment = await env.DB.prepare(
        `SELECT ce.id
         FROM course_enrollments ce
         INNER JOIN package_programmes pp ON pp.course_id = ce.course_id
         WHERE pp.programme_id = (
           SELECT m.programme_id FROM lessons l
           INNER JOIN modules m ON m.id = l.module_id
           WHERE l.id = ? LIMIT 1
         )
           AND lower(ce.student_email) = lower(?)
           AND ce.status = 'active'
         LIMIT 1`
      )
        .bind(lessonId, user.email)
        .first();

      if (!enrolment) {
        return jsonResponse(
          {
            success: false,
            error: "An active membership is required to play this lesson.",
            code: "ENROLMENT_REQUIRED",
          },
          403,
          {},
          request
        );
      }
    }

    const progress = await env.DB.prepare(
      `SELECT watch_position_seconds, watch_percent, is_completed, completed_at
       FROM lesson_progress
       WHERE user_id = ? AND lesson_id = ?
       LIMIT 1`
    )
      .bind(user.id, lessonId)
      .first();

    const ip = getClientIp(request);
    if (lesson.r2_object_key.startsWith("youtube:")) {
      const ytId = lesson.r2_object_key.slice("youtube:".length).trim();
      if (!/^[A-Za-z0-9_-]{11}$/.test(ytId)) {
        return jsonResponse(
          { success: false, error: "Invalid YouTube video reference." },
          409,
          {},
          request
        );
      }
      await lmsAudit(
        env,
        user.id,
        "student",
        "VIDEO_TOKEN_ISSUED",
        "lessons",
        lessonId,
        { provider: "youtube", youtube_id: ytId },
        ip
      );
      return jsonResponse(
        {
          success: true,
          video_type: "youtube",
          youtube_id: ytId,
          embed_url: `https://www.youtube-nocookie.com/embed/${ytId}?rel=0&modestbranding=1`,
          lesson: {
            id: lesson.id,
            title: lesson.title,
            description: lesson.description,
            duration_seconds:
              lesson.video_duration_seconds || lesson.duration_seconds || 0,
            module_title: lesson.module_title,
            programme_title: lesson.programme_title,
            programme_slug: lesson.programme_slug,
            is_free_preview: lesson.is_free_preview === 1,
            transcript: lesson.transcript || null,
          },
          progress: {
            watch_position_seconds: progress?.watch_position_seconds || 0,
            watch_percent: progress?.watch_percent || 0,
            is_completed: progress?.is_completed === 1,
            completed_at: progress?.completed_at || null,
          },
        },
        200,
        { "Cache-Control": "no-store, private" },
        request
      );
    }

    const videoSecret = getVideoSigningSecret(env);
    const expires = Math.floor(Date.now() / 1000) + 15 * 60;
    const token = await hmacHex(
      `${lessonId}:${user.id}:${expires}`,
      videoSecret
    );

    const playbackUrl = `/api/secure-video?lesson_id=${encodeURIComponent(
      lessonId
    )}&user_id=${encodeURIComponent(user.id)}&expires=${expires}&token=${token}`;

    await lmsAudit(
      env,
      user.id,
      "student",
      "VIDEO_TOKEN_ISSUED",
      "lessons",
      lessonId,
      { expires },
      ip
    );

    return jsonResponse(
      {
        success: true,
        video_type: "stream",
        lesson: {
          id: lesson.id,
          title: lesson.title,
          description: lesson.description,
          duration_seconds:
            lesson.video_duration_seconds || lesson.duration_seconds || 0,
          module_title: lesson.module_title,
          programme_title: lesson.programme_title,
          programme_slug: lesson.programme_slug,
          is_free_preview: lesson.is_free_preview === 1,
          transcript: lesson.transcript || null,
        },
        progress: {
          watch_position_seconds: progress?.watch_position_seconds || 0,
          watch_percent: progress?.watch_percent || 0,
          is_completed: progress?.is_completed === 1,
          completed_at: progress?.completed_at || null,
        },
        token,
        expires,
        expires_iso: new Date(expires * 1000).toISOString(),
        playback_url: playbackUrl,
      },
      200,
      { "Cache-Control": "no-store, private" },
      request
    );
  } catch (err) {
    console.error("Video token error:", err);
    return jsonResponse(
      { success: false, error: "Failed to generate video token." },
      500,
      {},
      request
    );
  }
}

function getVideoSigningSecret(env) {
  const secret =
    env?.VIDEO_SIGNING_SECRET || env?.ADMIN_JWT_SECRET || env?.JWT_SECRET;
  if (!secret) {
    if (env?.NODE_ENV === "production" || env?.ENVIRONMENT === "production") {
      throw new Error("VIDEO_SIGNING_SECRET must be configured in production.");
    }
    return "dev_local_video_signing_secret_not_for_production";
  }
  return secret;
}

async function hmacHex(data, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
