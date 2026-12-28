/**
 * Cloudflare Pages Function: Admin Video Asset Management
 * Route: /api/admin/videos
 *
 * Protected by admin/_middleware.js (JWT + RBAC + CSRF).
 *
 * Persists video catalogue rows in D1 (no localStorage) and attaches private
 * R2 objects to lessons. Object keys are validated against the server-side
 * upload prefix and must exist in R2 when the storage binding is configured.
 *
 * Endpoints:
 *   GET    /api/admin/videos                    — catalogue + lesson assets
 *   GET    /api/admin/videos?id=X&type=lesson   — single lesson asset
 *   POST   /api/admin/videos                    — create catalogue video
 *   POST   /api/admin/videos?action=attach      — attach uploaded R2 object to a lesson
 *   PUT    /api/admin/videos                    — update catalogue video / publish state
 *   DELETE /api/admin/videos?id=X&type=lesson   — remove lesson asset or catalogue row
 */

import {
  jsonResponse,
  handleOptions,
  sanitizeString,
  containsXss,
  logAudit,
} from "../_utils.js";
import { getB2Config } from "../_b2.js";

function generateId(prefix = "vid") {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
}

const ALLOWED_MIME = new Set(["video/mp4", "video/webm", "video/quicktime"]);

function extractYouTubeId(raw) {
  const val = String(raw || "").trim();
  if (!val) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(val)) return val;
  try {
    const u = new URL(val);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      const id = u.pathname.replace(/^\//, "").split("/")[0];
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const v = u.searchParams.get("v");
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts.length >= 2 && ["embed", "shorts", "live", "v"].includes(parts[0])) {
        return /^[A-Za-z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function keyExistsInStorage(env, key) {
  if (env?.STORAGE) {
    const head = await env.STORAGE.head(key);
    return Boolean(head);
  }
  const b2Config = getB2Config(env);
  if (b2Config.isConfigured) {
    return /^lms\/videos\/[A-Za-z0-9._-]{5,200}$/.test(key);
  }
  return false;
}

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

// ── GET ─────────────────────────────────────────────────────────────

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const type = url.searchParams.get("type") || "catalog";

  try {
    if (id && type === "lesson") {
      const video = await env.DB.prepare(
        "SELECT * FROM lesson_videos WHERE id = ? LIMIT 1"
      )
        .bind(id)
        .first();

      if (!video) {
        return jsonResponse({ success: false, error: "Lesson video not found." }, 404, {}, request);
      }
      return jsonResponse({ success: true, video }, 200, {}, request);
    }

    if (id) {
      const video = await env.DB.prepare(
        "SELECT * FROM lms_videos WHERE id = ? LIMIT 1"
      )
        .bind(id)
        .first();

      if (!video) {
        return jsonResponse({ success: false, error: "Video not found." }, 404, {}, request);
      }
      return jsonResponse({ success: true, video }, 200, {}, request);
    }

    const catalog = await env.DB.prepare(
      `SELECT * FROM lms_videos ORDER BY order_index ASC, created_at DESC`
    ).all();

    const lessonAssets = await env.DB.prepare(
      `SELECT lv.*, l.title AS lesson_title, m.title AS module_title,
              p.title AS programme_title
       FROM lesson_videos lv
       INNER JOIN lessons l ON l.id = lv.lesson_id
       INNER JOIN modules m ON m.id = l.module_id
       INNER JOIN programmes p ON p.id = m.programme_id
       WHERE lv.status != 'deleted'
       ORDER BY lv.created_at DESC
       LIMIT 200`
    ).all();

    const b2Config = getB2Config(env);
    return jsonResponse(
      {
        success: true,
        videos: catalog.results || [],
        lesson_videos: lessonAssets.results || [],
        storage_configured: Boolean(env?.STORAGE || b2Config.isConfigured),
        storage_provider: env?.STORAGE ? "r2" : (b2Config.isConfigured ? "backblaze_b2" : null),
      },
      200,
      {},
      request
    );
  } catch (err) {
    console.error("Admin videos GET error:", err);
    return jsonResponse({ success: false, error: "Failed to load video assets." }, 500, {}, request);
  }
}

// ── POST ────────────────────────────────────────────────────────────

export async function onRequestPost(context) {
  const { request, env } = context;
  const adminUser = context.data?.user;
  const url = new URL(request.url);
  const action = url.searchParams.get("action") || "catalog";

  try {
    const body = await request.json().catch(() => ({}));

    if (action === "attach") {
      return attachLessonVideo(request, env, adminUser, body);
    }

    return createCatalogVideo(request, env, adminUser, body);
  } catch (err) {
    console.error("Admin videos POST error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}

async function attachLessonVideo(request, env, adminUser, body) {
  const lessonId = String(body.lesson_id || "").trim();
  const youtubeRaw = String(body.youtube_url || body.video_url || "").trim();
  const r2ObjectKey = String(body.r2_object_key || "").trim();
  const mimeType = String(body.mime_type || "video/mp4");
  const fileSize = parseInt(body.file_size_bytes, 10) || 0;
  const duration = parseInt(body.duration_seconds, 10) || 0;
  const status = ["processing", "ready"].includes(body.status) ? body.status : (youtubeRaw ? "ready" : "processing");

  if (!lessonId || !/^[a-zA-Z0-9_-]{3,60}$/.test(lessonId)) {
    return jsonResponse({ success: false, error: "Valid lesson_id is required." }, 400, {}, request);
  }

  let storageKey = r2ObjectKey;
  let origFilename = body.original_filename ? String(body.original_filename).slice(0, 255) : null;

  if (youtubeRaw) {
    const ytId = extractYouTubeId(youtubeRaw);
    if (!ytId) {
      return jsonResponse(
        { success: false, error: "Invalid YouTube URL or Video ID." },
        400,
        {},
        request
      );
    }
    storageKey = `youtube:${ytId}`;
    origFilename = `https://www.youtube.com/watch?v=${ytId}`;
  } else {
    if (!r2ObjectKey || !/^lms\/videos\/[A-Za-z0-9._-]{5,200}$/.test(r2ObjectKey)) {
      return jsonResponse(
        { success: false, error: "Invalid R2 object key. Upload through the admin video uploader or provide a YouTube URL." },
        400,
        {},
        request
      );
    }

    if (!ALLOWED_MIME.has(mimeType)) {
      return jsonResponse({ success: false, error: "Unsupported video MIME type." }, 400, {}, request);
    }

    const b2Config = getB2Config(env);
    if (!env?.STORAGE && !b2Config.isConfigured) {
      return jsonResponse(
        {
          success: false,
          error: "Private video storage is not configured. Enable R2 or Backblaze B2 before attaching uploaded videos.",
          code: "STORAGE_NOT_CONFIGURED",
        },
        503,
        {},
        request
      );
    }

    const exists = await keyExistsInStorage(env, r2ObjectKey);
    if (!exists) {
      return jsonResponse(
        { success: false, error: "Uploaded object not found in private storage." },
        404,
        {},
        request
      );
    }
  }

  const lesson = await env.DB.prepare(
    "SELECT id, title FROM lessons WHERE id = ? LIMIT 1"
  )
    .bind(lessonId)
    .first();
  if (!lesson) {
    return jsonResponse({ success: false, error: "Lesson not found." }, 404, {}, request);
  }

  const id = generateId("lv");
  await env.DB.prepare(
    `INSERT INTO lesson_videos
       (id, lesson_id, r2_object_key, original_filename, mime_type,
        file_size_bytes, duration_seconds, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      lessonId,
      storageKey,
      origFilename,
      youtubeRaw ? "video/mp4" : mimeType,
      fileSize,
      duration,
      status
    )
    .run();

  if (duration > 0) {
    await env.DB.prepare(
      "UPDATE lessons SET duration_seconds = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    )
      .bind(duration, lessonId)
      .run()
      .catch(() => null);
  }

  await logAudit(env, adminUser?.email || "admin", "ATTACH_LESSON_VIDEO", "lesson_videos", {
    id,
    lessonId,
    r2ObjectKey: storageKey,
    status,
  });

  return jsonResponse({ success: true, id, message: "Video attached to lesson." }, 201, {}, request);
}

async function createCatalogVideo(request, env, adminUser, body) {
  const title = String(body.title || "").trim();
  if (!title || title.length < 2 || title.length > 200 || containsXss(title)) {
    return jsonResponse({ success: false, error: "Title must be 2–200 characters." }, 400, {}, request);
  }

  const category = String(body.category || "daily");
  if (!["daily", "pranayama", "hatha", "nidra", "lifestyle"].includes(category)) {
    return jsonResponse({ success: false, error: "Invalid category." }, 400, {}, request);
  }

  const duration = String(body.duration || "45 mins").slice(0, 30);
  const videoR2Key = body.video_r2_key ? String(body.video_r2_key).trim() : null;
  if (videoR2Key) {
    if (!/^lms\/videos\/[A-Za-z0-9._-]{5,200}$/.test(videoR2Key)) {
      return jsonResponse({ success: false, error: "Invalid R2 object key." }, 400, {}, request);
    }
    if (!(await keyExistsInStorage(env, videoR2Key))) {
      return jsonResponse({ success: false, error: "Uploaded object not found in private storage." }, 404, {}, request);
    }
  }

  const id = generateId("vid");
  const level = String(body.level || "All Levels").slice(0, 50);
  const batchName = String(body.batch_name || "2026 Morning Batch").slice(0, 100);
  const description = body.description ? String(body.description).slice(0, 2000) : null;
  const isPublished = body.is_published === true || body.is_published === 1 ? 1 : 0;
  const orderIndex = parseInt(body.order_index, 10) || 0;

  await env.DB.prepare(
    `INSERT INTO lms_videos
       (id, title, category, duration, level, batch_name, video_r2_key,
        video_url, description, order_index, is_published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      sanitizeString(title, 200),
      category,
      duration,
      level,
      batchName,
      videoR2Key,
      "",
      description,
      orderIndex,
      isPublished
    )
    .run();

  await logAudit(env, adminUser?.email || "admin", "CREATE_VIDEO", "lms_videos", { id, title });

  return jsonResponse({ success: true, id, message: "Video added to catalogue." }, 201, {}, request);
}

// ── PUT ─────────────────────────────────────────────────────────────

export async function onRequestPut(context) {
  const { request, env } = context;
  const adminUser = context.data?.user;

  try {
    const body = await request.json().catch(() => ({}));
    const id = String(body.id || "").trim();
    const type = body.type === "lesson" ? "lesson" : "catalog";

    if (!id) {
      return jsonResponse({ success: false, error: "Video id is required." }, 400, {}, request);
    }

    if (type === "lesson") {
      const allowed = new Set(["status", "duration_seconds", "original_filename"]);
      const clauses = [];
      const values = [];

      for (const [key, val] of Object.entries(body)) {
        if (!allowed.has(key)) continue;
        if (key === "status") {
          if (!["uploading", "processing", "ready", "error", "deleted"].includes(val)) continue;
          clauses.push("status = ?");
          values.push(val);
        } else if (key === "duration_seconds") {
          clauses.push("duration_seconds = ?");
          values.push(Math.max(0, parseInt(val, 10) || 0));
        } else if (key === "original_filename") {
          clauses.push("original_filename = ?");
          values.push(val ? String(val).slice(0, 255) : null);
        }
      }

      if (clauses.length === 0) {
        return jsonResponse({ success: false, error: "No valid fields to update." }, 400, {}, request);
      }

      values.push(id);
      const result = await env.DB.prepare(
        `UPDATE lesson_videos SET ${clauses.join(", ")} WHERE id = ?`
      )
        .bind(...values)
        .run();

      if (!result.meta?.changes) {
        return jsonResponse({ success: false, error: "Lesson video not found." }, 404, {}, request);
      }

      await logAudit(env, adminUser?.email || "admin", "UPDATE_LESSON_VIDEO", "lesson_videos", { id });
      return jsonResponse({ success: true, message: "Lesson video updated." }, 200, {}, request);
    }

    const allowed = new Set([
      "title",
      "category",
      "duration",
      "level",
      "batch_name",
      "video_r2_key",
      "description",
      "order_index",
      "is_published",
    ]);
    const clauses = [];
    const values = [];

    for (const [key, val] of Object.entries(body)) {
      if (key === "id" || key === "type" || !allowed.has(key)) continue;

      if (key === "title") {
        const t = String(val).trim();
        if (t.length < 2 || t.length > 200 || containsXss(t)) continue;
        clauses.push("title = ?");
        values.push(sanitizeString(t, 200));
      } else if (key === "category") {
        if (!["daily", "pranayama", "hatha", "nidra", "lifestyle"].includes(val)) continue;
        clauses.push("category = ?");
        values.push(val);
      } else if (key === "video_r2_key") {
        const k = val ? String(val).trim() : null;
        if (k && !/^lms\/videos\/[A-Za-z0-9._-]{5,200}$/.test(k)) continue;
        if (k && !(await keyExistsInStorage(env, k))) continue;
        clauses.push("video_r2_key = ?");
        values.push(k);
      } else if (key === "is_published") {
        clauses.push("is_published = ?");
        values.push(val === true || val === 1 ? 1 : 0);
      } else if (key === "order_index") {
        clauses.push("order_index = ?");
        values.push(parseInt(val, 10) || 0);
      } else if (["duration", "level", "batch_name"].includes(key)) {
        clauses.push(`${key} = ?`);
        values.push(String(val).slice(0, key === "duration" ? 30 : 100));
      } else if (key === "description") {
        clauses.push("description = ?");
        values.push(val ? String(val).slice(0, 2000) : null);
      }
    }

    if (clauses.length === 0) {
      return jsonResponse({ success: false, error: "No valid fields to update." }, 400, {}, request);
    }

    values.push(id);
    const result = await env.DB.prepare(
      `UPDATE lms_videos SET ${clauses.join(", ")} WHERE id = ?`
    )
      .bind(...values)
      .run();

    if (!result.meta?.changes) {
      return jsonResponse({ success: false, error: "Video not found." }, 404, {}, request);
    }

    await logAudit(env, adminUser?.email || "admin", "UPDATE_VIDEO", "lms_videos", { id });
    return jsonResponse({ success: true, message: "Video updated." }, 200, {}, request);
  } catch (err) {
    console.error("Admin videos PUT error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}

// ── DELETE ──────────────────────────────────────────────────────────

export async function onRequestDelete(context) {
  const { request, env } = context;
  const adminUser = context.data?.user;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const type = url.searchParams.get("type") === "lesson" ? "lesson" : "catalog";

  if (!id) {
    return jsonResponse({ success: false, error: "Video id is required." }, 400, {}, request);
  }

  try {
    if (type === "lesson") {
      const video = await env.DB.prepare(
        "SELECT id, r2_object_key FROM lesson_videos WHERE id = ? LIMIT 1"
      )
        .bind(id)
        .first();

      if (!video) {
        return jsonResponse({ success: false, error: "Lesson video not found." }, 404, {}, request);
      }

      // Soft-delete metadata; keep the object until an explicit cleanup pass.
      await env.DB.prepare(
        "UPDATE lesson_videos SET status = 'deleted' WHERE id = ?"
      )
        .bind(id)
        .run();

      await logAudit(env, adminUser?.email || "admin", "DELETE_LESSON_VIDEO", "lesson_videos", {
        id,
        r2ObjectKey: video.r2_object_key,
      });
      return jsonResponse({ success: true, message: "Lesson video removed." }, 200, {}, request);
    }

    const video = await env.DB.prepare(
      "SELECT id, title FROM lms_videos WHERE id = ? LIMIT 1"
    )
      .bind(id)
      .first();
    if (!video) {
      return jsonResponse({ success: false, error: "Video not found." }, 404, {}, request);
    }

    await env.DB.prepare("DELETE FROM lms_videos WHERE id = ?").bind(id).run();

    await logAudit(env, adminUser?.email || "admin", "DELETE_VIDEO", "lms_videos", {
      id,
      title: video.title,
    });

    return jsonResponse({ success: true, message: "Video deleted." }, 200, {}, request);
  } catch (err) {
    console.error("Admin videos DELETE error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}
