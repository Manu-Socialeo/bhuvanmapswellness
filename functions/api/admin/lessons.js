/**
 * Cloudflare Pages Function: Admin Lessons CRUD
 * Route: /api/admin/lessons
 *
 * Protected by admin/_middleware.js.
 *
 * Endpoints:
 *   GET    /api/admin/lessons?module_id=X     — List lessons for a module
 *   GET    /api/admin/lessons?id=X            — Get single lesson (with video info)
 *   POST   /api/admin/lessons                 — Create lesson
 *   PUT    /api/admin/lessons                 — Update lesson
 *   DELETE /api/admin/lessons?id=X            — Delete lesson
 */

import {
  jsonResponse,
  handleOptions,
  sanitizeString,
  containsXss,
  logAudit,
} from "../_utils.js";

function generateId(prefix = "les") {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
}

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

// ── GET ─────────────────────────────────────────────────────────────

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const moduleId = url.searchParams.get("module_id");

  try {
    if (id) {
      const lesson = await env.DB.prepare(
        "SELECT * FROM lessons WHERE id = ? LIMIT 1"
      ).bind(id).first();

      if (!lesson) {
        return jsonResponse({ success: false, error: "Lesson not found." }, 404, {}, request);
      }

      // Get attached video(s)
      const videos = await env.DB.prepare(
        "SELECT * FROM lesson_videos WHERE lesson_id = ? ORDER BY created_at DESC"
      ).bind(id).all();

      return jsonResponse({
        success: true,
        lesson,
        videos: videos.results || [],
      }, 200, {}, request);
    }

    if (moduleId) {
      const result = await env.DB.prepare(`
        SELECT l.*, lv.id AS video_id, lv.r2_object_key, lv.status AS video_status,
               lv.duration_seconds AS video_duration, lv.file_size_bytes
        FROM lessons l
        LEFT JOIN lesson_videos lv ON lv.lesson_id = l.id AND lv.status != 'deleted'
        WHERE l.module_id = ?
        ORDER BY l.sort_order ASC
      `).bind(moduleId).all();

      return jsonResponse({
        success: true,
        lessons: result.results || [],
        total: result.results?.length || 0,
      }, 200, {}, request);
    }

    // All lessons (paginated)
    const page = Math.max(1, parseInt(url.searchParams.get("page"), 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit"), 10) || 50));
    const offset = (page - 1) * limit;

    const result = await env.DB.prepare(`
      SELECT l.*, m.title AS module_title, p.title AS programme_title
      FROM lessons l
      LEFT JOIN modules m ON m.id = l.module_id
      LEFT JOIN programmes p ON p.id = m.programme_id
      ORDER BY p.sort_order ASC, m.sort_order ASC, l.sort_order ASC
      LIMIT ? OFFSET ?
    `).bind(limit, offset).all();

    const countResult = await env.DB.prepare(
      "SELECT COUNT(*) AS cnt FROM lessons"
    ).first();

    return jsonResponse({
      success: true,
      lessons: result.results || [],
      total: countResult?.cnt || 0,
      page,
      limit,
    }, 200, {}, request);
  } catch (err) {
    console.error("Admin lessons GET error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}

// ── POST (Create) ───────────────────────────────────────────────────

export async function onRequestPost(context) {
  const { request, env } = context;
  const adminUser = context.data?.user;

  try {
    const body = await request.json().catch(() => ({}));

    const moduleId = String(body.module_id || "").trim();
    const title = String(body.title || "").trim();

    if (!moduleId) {
      return jsonResponse({ success: false, error: "module_id is required." }, 400, {}, request);
    }
    if (!title || title.length < 2 || title.length > 200) {
      return jsonResponse({ success: false, error: "Title must be 2–200 characters." }, 400, {}, request);
    }
    if (containsXss(title)) {
      return jsonResponse({ success: false, error: "Title contains disallowed characters." }, 400, {}, request);
    }

    // Verify module exists
    const mod = await env.DB.prepare(
      "SELECT id FROM modules WHERE id = ? LIMIT 1"
    ).bind(moduleId).first();
    if (!mod) {
      return jsonResponse({ success: false, error: "Module not found." }, 404, {}, request);
    }

    const id = generateId("les");
    const description = body.description ? String(body.description).slice(0, 3000) : null;
    const durationSeconds = parseInt(body.duration_seconds, 10) || 0;
    const sortOrder = parseInt(body.sort_order, 10) || 0;
    const isPublished = body.is_published === true || body.is_published === 1 ? 1 : 0;
    const isFreePreview = body.is_free_preview === true || body.is_free_preview === 1 ? 1 : 0;
    const transcript = body.transcript ? String(body.transcript) : null;
    const thumbnailR2Key = body.thumbnail_r2_key ? String(body.thumbnail_r2_key).slice(0, 500) : null;

    await env.DB.prepare(`
      INSERT INTO lessons (id, module_id, title, description, duration_seconds, sort_order,
                           is_published, is_free_preview, transcript, thumbnail_r2_key)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
      .bind(id, moduleId, sanitizeString(title, 200), description,
            durationSeconds, sortOrder, isPublished, isFreePreview,
            transcript, thumbnailR2Key)
      .run();

    // If a video R2 key is provided, validate it and create the asset row.
    // Clients may not choose arbitrary object keys.
    if (body.r2_object_key) {
      const r2Key = String(body.r2_object_key).trim();
      if (!/^lms\/videos\/[A-Za-z0-9._-]{5,200}$/.test(r2Key)) {
        return jsonResponse(
          { success: false, error: "Invalid R2 object key. Upload through the admin uploader." },
          400,
          {},
          request
        );
      }
      if (!env?.STORAGE) {
        return jsonResponse(
          {
            success: false,
            error: "R2 storage binding is not configured.",
            code: "STORAGE_NOT_CONFIGURED",
          },
          503,
          {},
          request
        );
      }
      const head = await env.STORAGE.head(r2Key);
      if (!head) {
        return jsonResponse(
          { success: false, error: "Uploaded object not found in R2." },
          404,
          {},
          request
        );
      }

      const videoId = generateId("lv");
      await env.DB.prepare(`
        INSERT INTO lesson_videos (id, lesson_id, r2_object_key, original_filename,
                                   mime_type, file_size_bytes, duration_seconds, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
        .bind(
          videoId,
          id,
          r2Key,
          body.original_filename ? String(body.original_filename).slice(0, 255) : null,
          body.mime_type || "video/mp4",
          parseInt(body.file_size_bytes, 10) || Number(head.size) || 0,
          parseInt(body.video_duration_seconds, 10) || 0,
          body.video_status || "processing"
        )
        .run();
    }

    await logAudit(env, adminUser?.email || "admin", "CREATE_LESSON", "lessons", { id, title, moduleId });

    return jsonResponse({ success: true, id, message: "Lesson created." }, 201, {}, request);
  } catch (err) {
    console.error("Admin lessons POST error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}

// ── PUT (Update) ────────────────────────────────────────────────────

export async function onRequestPut(context) {
  const { request, env } = context;
  const adminUser = context.data?.user;

  try {
    const body = await request.json().catch(() => ({}));
    const id = String(body.id || "").trim();

    if (!id) {
      return jsonResponse({ success: false, error: "Lesson id is required." }, 400, {}, request);
    }

    const existing = await env.DB.prepare(
      "SELECT id FROM lessons WHERE id = ? LIMIT 1"
    ).bind(id).first();
    if (!existing) {
      return jsonResponse({ success: false, error: "Lesson not found." }, 404, {}, request);
    }

    const ALLOWED_COLUMNS = new Set([
      "title", "description", "duration_seconds", "sort_order",
      "is_published", "is_free_preview", "transcript", "thumbnail_r2_key",
    ]);

    const setClauses = [];
    const values = [];

    for (const [key, val] of Object.entries(body)) {
      if (key === "id") continue;
      if (!ALLOWED_COLUMNS.has(key)) continue;

      if (key === "title") {
        const t = String(val).trim();
        if (t.length < 2 || t.length > 200 || containsXss(t)) continue;
        setClauses.push("title = ?");
        values.push(sanitizeString(t, 200));
      } else if (key === "description") {
        setClauses.push("description = ?");
        values.push(val ? String(val).slice(0, 3000) : null);
      } else if (key === "duration_seconds") {
        setClauses.push("duration_seconds = ?");
        values.push(Math.max(0, parseInt(val, 10) || 0));
      } else if (key === "sort_order") {
        setClauses.push("sort_order = ?");
        values.push(parseInt(val, 10) || 0);
      } else if (key === "is_published") {
        setClauses.push("is_published = ?");
        values.push(val === true || val === 1 ? 1 : 0);
      } else if (key === "is_free_preview") {
        setClauses.push("is_free_preview = ?");
        values.push(val === true || val === 1 ? 1 : 0);
      } else if (key === "transcript") {
        setClauses.push("transcript = ?");
        values.push(val ? String(val) : null);
      } else if (key === "thumbnail_r2_key") {
        setClauses.push("thumbnail_r2_key = ?");
        values.push(val ? String(val).slice(0, 500) : null);
      }
    }

    if (setClauses.length === 0) {
      return jsonResponse({ success: false, error: "No valid fields to update." }, 400, {}, request);
    }

    setClauses.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await env.DB.prepare(
      `UPDATE lessons SET ${setClauses.join(", ")} WHERE id = ?`
    ).bind(...values).run();

    await logAudit(env, adminUser?.email || "admin", "UPDATE_LESSON", "lessons", { id });

    return jsonResponse({ success: true, message: "Lesson updated." }, 200, {}, request);
  } catch (err) {
    console.error("Admin lessons PUT error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}

// ── DELETE ───────────────────────────────────────────────────────────

export async function onRequestDelete(context) {
  const { request, env } = context;
  const adminUser = context.data?.user;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return jsonResponse({ success: false, error: "Lesson id is required." }, 400, {}, request);
  }

  try {
    const existing = await env.DB.prepare(
      "SELECT id, title FROM lessons WHERE id = ? LIMIT 1"
    ).bind(id).first();
    if (!existing) {
      return jsonResponse({ success: false, error: "Lesson not found." }, 404, {}, request);
    }

    // CASCADE: lesson_videos, lesson_progress for this lesson will be deleted
    await env.DB.prepare("DELETE FROM lessons WHERE id = ?").bind(id).run();

    await logAudit(env, adminUser?.email || "admin", "DELETE_LESSON", "lessons", { id, title: existing.title });

    return jsonResponse({ success: true, message: "Lesson deleted." }, 200, {}, request);
  } catch (err) {
    console.error("Admin lessons DELETE error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}
