/**
 * Cloudflare Pages Function: Authenticated Lesson Media Stream
 * Route: GET /api/secure-video?lesson_id=...&user_id=...&expires=...&token=...
 *
 * Security model (honest, enforceable at the edge):
 * 1. Short-lived HMAC-SHA256 token minted by /api/student/video-token and
 *    bound to lesson + student + expiry.
 * 2. The request must carry a valid student session cookie for the SAME
 *    student the token was minted for.
 * 3. Live authorisation: lesson/module/programme must be published, the
 *    video asset must be ready, and (unless free preview) the student must
 *    still hold an active enrolment. Revocation therefore takes effect
 *    immediately, not when the token expires.
 * 4. The R2 object key comes from D1 only — never from the client.
 * 5. Byte-range streaming is supported for seeking.
 *
 * This is access control, not DRM. It prevents public/hotlinked access and
 * casual downloads; it cannot prevent screen recording.
 */

import {
  timingSafeEqual,
  getCorsHeaders,
  handleOptions,
  jsonResponse,
} from "./_utils.js";
import { resolveSession } from "./student/auth.js";
import { b2GetFileStream, getB2Config } from "./_b2.js";

function getVideoSecret(env) {
  const secret =
    env?.VIDEO_SIGNING_SECRET || env?.ADMIN_JWT_SECRET || env?.JWT_SECRET;
  if (!secret) {
    if (env?.NODE_ENV === "production" || env?.ENVIRONMENT === "production") {
      throw new Error(
        "VIDEO_SIGNING_SECRET or ADMIN_JWT_SECRET must be configured in production environment secrets."
      );
    }
    return "dev_local_video_signing_secret_not_for_production";
  }
  return secret;
}

function isAllowedReferer(request) {
  const referer = request.headers.get("referer");
  if (!referer) return true; // native media requests may omit it; token + session still required

  try {
    const origin = new URL(referer).origin;
    return (
      origin === "https://www.bhuvanmapswellness.com" ||
      origin === "https://bhuvanmapswellness.com" ||
      origin === "https://bhuvan-maps-wellness.pages.dev" ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
    );
  } catch {
    return false;
  }
}

function parseRangeHeader(rangeHeader, totalSize) {
  if (!rangeHeader || totalSize <= 0) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return null;

  let start;
  let end;
  if (match[1] === "" && match[2] === "") return null;

  if (match[1] === "") {
    const suffix = parseInt(match[2], 10);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(0, totalSize - suffix);
    end = totalSize - 1;
  } else {
    start = parseInt(match[1], 10);
    end = match[2] === "" ? totalSize - 1 : parseInt(match[2], 10);
  }

  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  if (start < 0 || start >= totalSize || end < start) return null;
  end = Math.min(end, totalSize - 1);
  return { start, end };
}

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

// Legacy unauthenticated token minting is intentionally removed.
export async function onRequestPost(context) {
  return jsonResponse(
    {
      success: false,
      error:
        "Playback tokens are issued by /api/student/video-token after server-side entitlement checks.",
      code: "TOKEN_MINTING_DISABLED",
    },
    405,
    {},
    context.request
  );
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  if (!isAllowedReferer(request)) {
    return new Response("Unauthorized playback domain.", {
      status: 403,
      headers: getCorsHeaders(request),
    });
  }

  const lessonId = url.searchParams.get("lesson_id") || "";
  const userId = url.searchParams.get("user_id") || "";
  const token = url.searchParams.get("token") || "";
  const expires = parseInt(url.searchParams.get("expires") || "0", 10);

  if (!/^[a-zA-Z0-9_-]{3,60}$/.test(lessonId) || !/^[a-zA-Z0-9_-]{3,60}$/.test(userId)) {
    return jsonResponse(
      { success: false, error: "Invalid playback request.", code: "INVALID_REQUEST" },
      400,
      {},
      request
    );
  }

  const now = Math.floor(Date.now() / 1000);
  if (!token || !expires || now > expires || expires - now > 60 * 60) {
    return jsonResponse(
      {
        success: false,
        error: "Playback session expired or invalid. Please refresh the lesson.",
        code: "TOKEN_EXPIRED",
      },
      401,
      {},
      request
    );
  }

  let signingSecret;
  try {
    signingSecret = getVideoSecret(env);
  } catch {
    return jsonResponse(
      {
        success: false,
        error: "Server configuration error: VIDEO_SIGNING_SECRET required.",
      },
      500,
      {},
      request
    );
  }

  const expectedSignature = await generateSignature(
    `${lessonId}:${userId}:${expires}`,
    signingSecret
  );
  if (!timingSafeEqual(token, expectedSignature)) {
    return new Response("Invalid signature token. Playback forbidden.", {
      status: 403,
      headers: getCorsHeaders(request),
    });
  }

  // The token is bound to a student; that student must be the authenticated
  // session holder. This blocks copied/shared playback URLs.
  const sessionUser = await resolveSession(request, env).catch(() => null);
  if (!sessionUser) {
    return jsonResponse(
      {
        success: false,
        error: "Authentication required for this lesson.",
        code: "AUTH_REQUIRED",
      },
      401,
      {},
      request
    );
  }
  if (sessionUser.id !== userId) {
    return jsonResponse(
      {
        success: false,
        error: "Session does not match playback token owner.",
        code: "FORBIDDEN_USER_MISMATCH",
      },
      403,
      {},
      request
    );
  }

  const b2Config = getB2Config(env);
  if (!env?.STORAGE && !b2Config.isConfigured) {
    return jsonResponse(
      {
        success: false,
        error: "Private video storage is not configured yet.",
        code: "STORAGE_NOT_CONFIGURED",
      },
      503,
      {},
      request
    );
  }

  try {
    // Resolve lesson + ready asset from D1. Never accept an object key from
    // the browser.
    const lesson = await env.DB.prepare(
      `SELECT l.id, l.is_free_preview, lv.r2_object_key, lv.mime_type
       FROM lessons l
       INNER JOIN modules m ON m.id = l.module_id
       INNER JOIN programmes p ON p.id = m.programme_id
       INNER JOIN lesson_videos lv ON lv.lesson_id = l.id AND lv.status = 'ready'
       WHERE l.id = ?
         AND l.is_published = 1
         AND m.is_published = 1
         AND p.is_published = 1
       ORDER BY lv.created_at DESC
       LIMIT 1`
    )
      .bind(lessonId)
      .first();

    if (!lesson || !lesson.r2_object_key) {
      return jsonResponse(
        {
          success: false,
          error: "Lesson video is not available.",
          code: "VIDEO_NOT_AVAILABLE",
        },
        404,
        {},
        request
      );
    }

    if (lesson.is_free_preview !== 1) {
      const enrolment = await env.DB.prepare(
        `SELECT ce.id
         FROM lessons l
         INNER JOIN modules m ON m.id = l.module_id
         INNER JOIN package_programmes pp ON pp.programme_id = m.programme_id
         INNER JOIN course_enrollments ce ON ce.course_id = pp.course_id
         WHERE l.id = ?
           AND lower(ce.student_email) = lower(?)
           AND ce.status = 'active'
         LIMIT 1`
      )
        .bind(lessonId, sessionUser.email)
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

    const rangeHeader = request.headers.get("range") || undefined;
    const headers = new Headers();
    let streamBody;
    let status = 200;

    if (env?.STORAGE) {
      const object = await env.STORAGE.get(lesson.r2_object_key, {
        range: rangeHeader,
      });

      if (!object) {
        return jsonResponse(
          { success: false, error: "Video object not found.", code: "OBJECT_NOT_FOUND" },
          404,
          {},
          request
        );
      }

      if (typeof object.writeHttpMetadata === "function") {
        object.writeHttpMetadata(headers);
      }
      if (object.httpEtag) {
        headers.set("etag", object.httpEtag);
      }

      const totalSize = Number(object.size) || 0;
      const range = parseRangeHeader(rangeHeader, totalSize);

      if (range) {
        const length = range.end - range.start + 1;
        headers.set("Content-Range", `bytes ${range.start}-${range.end}/${totalSize}`);
        headers.set("Content-Length", String(length));
        status = 206;
      } else if (totalSize > 0) {
        headers.set("Content-Length", String(totalSize));
      }
      streamBody = object.body;
    } else {
      // Stream from Backblaze B2 Private Storage
      const b2Resp = await b2GetFileStream(env, lesson.r2_object_key, rangeHeader);
      if (!b2Resp || b2Resp.status === 404) {
        return jsonResponse(
          { success: false, error: "Video object not found in private storage.", code: "OBJECT_NOT_FOUND" },
          404,
          {},
          request
        );
      }
      if (!b2Resp.ok && b2Resp.status !== 206) {
        return jsonResponse(
          { success: false, error: "Unable to stream video from private storage.", code: "STREAM_ERROR" },
          b2Resp.status,
          {},
          request
        );
      }

      status = b2Resp.status;
      if (b2Resp.headers.get("content-range")) {
        headers.set("Content-Range", b2Resp.headers.get("content-range"));
      }
      if (b2Resp.headers.get("content-length")) {
        headers.set("Content-Length", b2Resp.headers.get("content-length"));
      }
      if (b2Resp.headers.get("etag")) {
        headers.set("etag", b2Resp.headers.get("etag"));
      }
      streamBody = b2Resp.body;
    }

    headers.set(
      "Content-Type",
      headers.get("Content-Type") || lesson.mime_type || "video/mp4"
    );
    headers.set("Accept-Ranges", "bytes");
    headers.set("Content-Disposition", "inline");
    headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    headers.set("Cross-Origin-Resource-Policy", "same-origin");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("X-Frame-Options", "SAMEORIGIN");

    return new Response(streamBody, { status, headers });
  } catch (err) {
    console.error("Secure video streaming error:", err);
    return jsonResponse(
      { success: false, error: "Unable to stream this lesson right now." },
      500,
      {},
      request
    );
  }
}

async function generateSignature(data, secret) {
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
