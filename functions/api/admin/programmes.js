/**
 * Cloudflare Pages Function: Admin Programmes CRUD
 * Route: /api/admin/programmes
 *
 * Protected by admin/_middleware.js (JWT + RBAC).
 *
 * Endpoints:
 *   GET    /api/admin/programmes             — List all programmes (with optional filters)
 *   GET    /api/admin/programmes?id=<id>     — Get single programme
 *   POST   /api/admin/programmes             — Create programme
 *   PUT    /api/admin/programmes              — Update programme
 *   DELETE /api/admin/programmes?id=<id>     — Delete programme
 */

import {
  jsonResponse,
  handleOptions,
  sanitizeString,
  containsXss,
  logAudit,
} from "../_utils.js";

function generateId(prefix = "prg") {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

const ALLOWED_DISCIPLINES = new Set([
  "Hatha Yoga", "Pranayama", "Meditation",
  "Mysore Ashtanga", "Yin Yoga", "Yoga Nidra", "All",
]);

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

// ── GET ─────────────────────────────────────────────────────────────

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  try {
    if (id) {
      const programme = await env.DB.prepare(
        "SELECT * FROM programmes WHERE id = ? LIMIT 1"
      )
        .bind(id)
        .first();

      if (!programme) {
        return jsonResponse({ success: false, error: "Programme not found." }, 404, {}, request);
      }

      // Get linked packages
      const packages = await env.DB.prepare(`
        SELECT pp.id, pp.course_id, c.title AS package_title
        FROM package_programmes pp
        INNER JOIN courses c ON c.id = pp.course_id
        WHERE pp.programme_id = ?
      `)
        .bind(id)
        .all();

      return jsonResponse({
        success: true,
        programme,
        linked_packages: packages.results || [],
      }, 200, {}, request);
    }

    // List all
    const result = await env.DB.prepare(
      "SELECT * FROM programmes ORDER BY sort_order ASC, created_at DESC"
    ).all();

    return jsonResponse({
      success: true,
      programmes: result.results || [],
      total: result.results?.length || 0,
    }, 200, {}, request);
  } catch (err) {
    console.error("Admin programmes GET error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}

// ── POST (Create) ───────────────────────────────────────────────────

export async function onRequestPost(context) {
  const { request, env } = context;
  const adminUser = context.data?.user;

  try {
    const body = await request.json().catch(() => ({}));

    const title = String(body.title || "").trim();
    if (!title || title.length < 2 || title.length > 150) {
      return jsonResponse({ success: false, error: "Title must be 2–150 characters." }, 400, {}, request);
    }
    if (containsXss(title)) {
      return jsonResponse({ success: false, error: "Title contains disallowed characters." }, 400, {}, request);
    }

    const slug = slugify(body.slug || title);
    if (!slug || slug.length < 2) {
      return jsonResponse({ success: false, error: "Invalid slug." }, 400, {}, request);
    }

    // Check slug uniqueness
    const existing = await env.DB.prepare(
      "SELECT id FROM programmes WHERE slug = ? LIMIT 1"
    ).bind(slug).first();
    if (existing) {
      return jsonResponse({ success: false, error: `Slug '${slug}' already exists.` }, 409, {}, request);
    }

    const discipline = body.discipline || null;
    if (discipline && !ALLOWED_DISCIPLINES.has(discipline)) {
      return jsonResponse({ success: false, error: "Invalid discipline." }, 400, {}, request);
    }

    const id = generateId("prg");
    const description = body.description ? String(body.description).slice(0, 3000) : null;
    const thumbnailUrl = body.thumbnail_url ? String(body.thumbnail_url).slice(0, 500) : null;
    const isPublished = body.is_published === true || body.is_published === 1 ? 1 : 0;
    const sortOrder = parseInt(body.sort_order, 10) || 0;

    await env.DB.prepare(`
      INSERT INTO programmes (id, title, slug, description, discipline, thumbnail_url, is_published, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
      .bind(id, sanitizeString(title, 150), slug, description, discipline, thumbnailUrl, isPublished, sortOrder)
      .run();

    // Link to packages if provided
    if (Array.isArray(body.package_ids)) {
      for (const courseId of body.package_ids) {
        const ppId = generateId("pp");
        await env.DB.prepare(
          "INSERT OR IGNORE INTO package_programmes (id, course_id, programme_id) VALUES (?, ?, ?)"
        ).bind(ppId, String(courseId), id).run().catch(() => null);
      }
    }

    await logAudit(env, adminUser?.email || "admin", "CREATE_PROGRAMME", "programmes", { id, title });

    return jsonResponse({ success: true, id, slug, message: "Programme created." }, 201, {}, request);
  } catch (err) {
    console.error("Admin programmes POST error:", err);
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
      return jsonResponse({ success: false, error: "Programme id is required." }, 400, {}, request);
    }

    const existing = await env.DB.prepare(
      "SELECT id FROM programmes WHERE id = ? LIMIT 1"
    ).bind(id).first();

    if (!existing) {
      return jsonResponse({ success: false, error: "Programme not found." }, 404, {}, request);
    }

    // Build dynamic UPDATE with whitelisted columns
    const ALLOWED_COLUMNS = new Set([
      "title", "slug", "description", "discipline",
      "thumbnail_url", "is_published", "sort_order",
    ]);

    const setClauses = [];
    const values = [];

    for (const [key, val] of Object.entries(body)) {
      if (key === "id") continue;
      if (!ALLOWED_COLUMNS.has(key)) continue;

      if (key === "title") {
        const t = String(val).trim();
        if (t.length < 2 || t.length > 150 || containsXss(t)) continue;
        setClauses.push("title = ?");
        values.push(sanitizeString(t, 150));
      } else if (key === "slug") {
        const s = slugify(val);
        if (!s || s.length < 2) continue;
        setClauses.push("slug = ?");
        values.push(s);
      } else if (key === "discipline") {
        if (val !== null && !ALLOWED_DISCIPLINES.has(val)) continue;
        setClauses.push("discipline = ?");
        values.push(val);
      } else if (key === "is_published") {
        setClauses.push("is_published = ?");
        values.push(val === true || val === 1 ? 1 : 0);
      } else if (key === "sort_order") {
        setClauses.push("sort_order = ?");
        values.push(parseInt(val, 10) || 0);
      } else if (key === "description") {
        setClauses.push("description = ?");
        values.push(val ? String(val).slice(0, 3000) : null);
      } else if (key === "thumbnail_url") {
        setClauses.push("thumbnail_url = ?");
        values.push(val ? String(val).slice(0, 500) : null);
      }
    }

    if (setClauses.length === 0) {
      return jsonResponse({ success: false, error: "No valid fields to update." }, 400, {}, request);
    }

    setClauses.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await env.DB.prepare(
      `UPDATE programmes SET ${setClauses.join(", ")} WHERE id = ?`
    ).bind(...values).run();

    // Update package links if provided
    if (Array.isArray(body.package_ids)) {
      await env.DB.prepare("DELETE FROM package_programmes WHERE programme_id = ?")
        .bind(id).run();
      for (const courseId of body.package_ids) {
        const ppId = generateId("pp");
        await env.DB.prepare(
          "INSERT OR IGNORE INTO package_programmes (id, course_id, programme_id) VALUES (?, ?, ?)"
        ).bind(ppId, String(courseId), id).run().catch(() => null);
      }
    }

    await logAudit(env, adminUser?.email || "admin", "UPDATE_PROGRAMME", "programmes", { id });

    return jsonResponse({ success: true, message: "Programme updated." }, 200, {}, request);
  } catch (err) {
    console.error("Admin programmes PUT error:", err);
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
    return jsonResponse({ success: false, error: "Programme id is required." }, 400, {}, request);
  }

  try {
    const existing = await env.DB.prepare(
      "SELECT id, title FROM programmes WHERE id = ? LIMIT 1"
    ).bind(id).first();

    if (!existing) {
      return jsonResponse({ success: false, error: "Programme not found." }, 404, {}, request);
    }

    // CASCADE will remove package_programmes, modules → lessons → lesson_videos, lesson_progress
    await env.DB.prepare("DELETE FROM programmes WHERE id = ?").bind(id).run();

    await logAudit(env, adminUser?.email || "admin", "DELETE_PROGRAMME", "programmes", { id, title: existing.title });

    return jsonResponse({ success: true, message: "Programme deleted." }, 200, {}, request);
  } catch (err) {
    console.error("Admin programmes DELETE error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}
