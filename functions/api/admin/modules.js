/**
 * Cloudflare Pages Function: Admin Modules CRUD
 * Route: /api/admin/modules
 *
 * Protected by admin/_middleware.js.
 *
 * Endpoints:
 *   GET    /api/admin/modules?programme_id=X  — List modules for a programme
 *   GET    /api/admin/modules?id=X            — Get single module
 *   POST   /api/admin/modules                 — Create module
 *   PUT    /api/admin/modules                 — Update module
 *   DELETE /api/admin/modules?id=X            — Delete module
 */

import {
  jsonResponse,
  handleOptions,
  sanitizeString,
  containsXss,
  logAudit,
} from "../_utils.js";

function generateId(prefix = "mod") {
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
  const programmeId = url.searchParams.get("programme_id");

  try {
    if (id) {
      const mod = await env.DB.prepare(
        "SELECT * FROM modules WHERE id = ? LIMIT 1"
      ).bind(id).first();

      if (!mod) {
        return jsonResponse({ success: false, error: "Module not found." }, 404, {}, request);
      }

      return jsonResponse({ success: true, module: mod }, 200, {}, request);
    }

    if (programmeId) {
      const result = await env.DB.prepare(
        "SELECT * FROM modules WHERE programme_id = ? ORDER BY sort_order ASC"
      ).bind(programmeId).all();

      return jsonResponse({
        success: true,
        modules: result.results || [],
        total: result.results?.length || 0,
      }, 200, {}, request);
    }

    // All modules
    const result = await env.DB.prepare(
      `SELECT m.*, p.title AS programme_title
       FROM modules m
       LEFT JOIN programmes p ON p.id = m.programme_id
       ORDER BY m.programme_id, m.sort_order ASC`
    ).all();

    return jsonResponse({
      success: true,
      modules: result.results || [],
      total: result.results?.length || 0,
    }, 200, {}, request);
  } catch (err) {
    console.error("Admin modules GET error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}

// ── POST (Create) ───────────────────────────────────────────────────

export async function onRequestPost(context) {
  const { request, env } = context;
  const adminUser = context.data?.user;

  try {
    const body = await request.json().catch(() => ({}));

    const programmeId = String(body.programme_id || "").trim();
    const title = String(body.title || "").trim();

    if (!programmeId) {
      return jsonResponse({ success: false, error: "programme_id is required." }, 400, {}, request);
    }
    if (!title || title.length < 2 || title.length > 150) {
      return jsonResponse({ success: false, error: "Title must be 2–150 characters." }, 400, {}, request);
    }
    if (containsXss(title)) {
      return jsonResponse({ success: false, error: "Title contains disallowed characters." }, 400, {}, request);
    }

    // Verify programme exists
    const prog = await env.DB.prepare(
      "SELECT id FROM programmes WHERE id = ? LIMIT 1"
    ).bind(programmeId).first();
    if (!prog) {
      return jsonResponse({ success: false, error: "Programme not found." }, 404, {}, request);
    }

    const id = generateId("mod");
    const description = body.description ? String(body.description).slice(0, 2000) : null;
    const sortOrder = parseInt(body.sort_order, 10) || 0;
    const isPublished = body.is_published === true || body.is_published === 1 ? 1 : 0;

    await env.DB.prepare(`
      INSERT INTO modules (id, programme_id, title, description, sort_order, is_published)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
      .bind(id, programmeId, sanitizeString(title, 150), description, sortOrder, isPublished)
      .run();

    await logAudit(env, adminUser?.email || "admin", "CREATE_MODULE", "modules", { id, title, programmeId });

    return jsonResponse({ success: true, id, message: "Module created." }, 201, {}, request);
  } catch (err) {
    console.error("Admin modules POST error:", err);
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
      return jsonResponse({ success: false, error: "Module id is required." }, 400, {}, request);
    }

    const existing = await env.DB.prepare(
      "SELECT id FROM modules WHERE id = ? LIMIT 1"
    ).bind(id).first();
    if (!existing) {
      return jsonResponse({ success: false, error: "Module not found." }, 404, {}, request);
    }

    const ALLOWED_COLUMNS = new Set(["title", "description", "sort_order", "is_published"]);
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
      } else if (key === "description") {
        setClauses.push("description = ?");
        values.push(val ? String(val).slice(0, 2000) : null);
      } else if (key === "sort_order") {
        setClauses.push("sort_order = ?");
        values.push(parseInt(val, 10) || 0);
      } else if (key === "is_published") {
        setClauses.push("is_published = ?");
        values.push(val === true || val === 1 ? 1 : 0);
      }
    }

    if (setClauses.length === 0) {
      return jsonResponse({ success: false, error: "No valid fields to update." }, 400, {}, request);
    }

    setClauses.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await env.DB.prepare(
      `UPDATE modules SET ${setClauses.join(", ")} WHERE id = ?`
    ).bind(...values).run();

    await logAudit(env, adminUser?.email || "admin", "UPDATE_MODULE", "modules", { id });

    return jsonResponse({ success: true, message: "Module updated." }, 200, {}, request);
  } catch (err) {
    console.error("Admin modules PUT error:", err);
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
    return jsonResponse({ success: false, error: "Module id is required." }, 400, {}, request);
  }

  try {
    const existing = await env.DB.prepare(
      "SELECT id, title FROM modules WHERE id = ? LIMIT 1"
    ).bind(id).first();
    if (!existing) {
      return jsonResponse({ success: false, error: "Module not found." }, 404, {}, request);
    }

    await env.DB.prepare("DELETE FROM modules WHERE id = ?").bind(id).run();

    await logAudit(env, adminUser?.email || "admin", "DELETE_MODULE", "modules", { id, title: existing.title });

    return jsonResponse({ success: true, message: "Module deleted." }, 200, {}, request);
  } catch (err) {
    console.error("Admin modules DELETE error:", err);
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}
