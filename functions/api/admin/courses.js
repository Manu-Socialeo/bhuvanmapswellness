/**
 * Cloudflare Worker / Pages Function: Admin Courses & Plans Management (CRUD)
 * Route: /api/admin/courses
 */

import {
  jsonResponse,
  handleOptions,
  logAudit,
  hasRole,
  ROLES,
  sanitizeString,
  containsXss,
  validateColumnWhitelist,
  WHITELIST_COURSES_COLUMNS
} from "../_utils.js";

export async function onRequestOptions() {
  return handleOptions();
}

const DEFAULT_COURSES = [
  {
    id: "crs_1month",
    title: "1 Month Foundation Sadhana",
    slug: "1-month-foundation",
    description: "Daily interactive morning practice on Google Meet. Master authentic Surya Namaskar, joint opening (Sukshma Vyayama), and introductory Pranayama breathwork.",
    duration: "1 Month (20 Live Classes)",
    priceInr: 2000,
    priceUsd: 47,
    originalPriceInr: 4000,
    capacity: 50,
    enrolledCount: 8,
    category: "Live Morning Batch",
    thumbnailUrl: "/images/classes/hatha.jpg",
    isPublished: true,
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "crs_3month",
    title: "3 Months Deep Transformation",
    slug: "3-months-transformation",
    description: "Our most popular holistic reset. Deepen flexibility, correct posture, balance sleep cycles, alleviate anxiety, and experience guided Yoga Nidra deep relaxation.",
    duration: "3 Months (60 Live Classes)",
    priceInr: 5000,
    priceUsd: 110,
    originalPriceInr: 12000,
    capacity: 50,
    enrolledCount: 24,
    category: "Live Morning Batch",
    thumbnailUrl: "/images/classes/ashtanga.jpg",
    isPublished: true,
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "crs_6month",
    title: "6 Months Complete Yogic Living",
    slug: "6-months-mastery",
    description: "Comprehensive Yogic lifestyle immersion. Master progressive Asana series, advanced Pranayama, daily routine synchronization, and lifetime emotional resilience.",
    duration: "6 Months (120 Live Classes)",
    priceInr: 8000,
    priceUsd: 220,
    originalPriceInr: 24000,
    capacity: 50,
    enrolledCount: 10,
    category: "Live Morning Batch",
    thumbnailUrl: "/images/classes/nidra.jpg",
    isPublished: true,
    createdAt: "2026-01-01T00:00:00Z",
  }
];

export async function onRequestGet(context) {
  const { env } = context;

  try {
    let courses = [];

    if (env.DB) {
      try {
        const { results } = await env.DB.prepare(`
          SELECT 
            c.*,
            (SELECT COUNT(*) FROM course_enrollments e WHERE e.course_id = c.id AND e.status = 'active') as active_enrolled
          FROM courses c
          ORDER BY c.price_inr ASC
        `).all();

        if (results && results.length > 0) {
          courses = results.map(c => ({
            id: c.id,
            title: c.title,
            slug: c.slug,
            description: c.description,
            duration: c.duration,
            priceInr: c.price_inr,
            capacity: c.capacity,
            enrolledCount: c.active_enrolled || 0,
            category: c.category,
            thumbnailUrl: c.thumbnail_url,
            isPublished: Boolean(c.is_published),
            createdAt: c.created_at,
          }));
        }
      } catch (dbErr) {
        console.warn("DB query failed in courses GET:", dbErr.message);
      }
    }

    if (courses.length === 0) {
      courses = DEFAULT_COURSES;
    }

    return jsonResponse({
      success: true,
      courses,
      count: courses.length,
      source: env.DB && courses !== DEFAULT_COURSES ? "Cloudflare D1" : "Edge Catalog",
    });

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const data = await request.json().catch(() => null);
    if (!data) {
      return jsonResponse({ success: false, error: "Valid JSON payload required." }, 400);
    }

    const {
      title,
      slug,
      description,
      duration,
      priceInr,
      capacity = 50,
      category = "Live Morning Batch",
      thumbnailUrl = "/images/classes/hatha.jpg",
      isPublished = true,
    } = data;

    if (!title || priceInr === undefined) {
      return jsonResponse({ success: false, error: "Course title and price in INR are required." }, 400);
    }

    if (containsXss(title)) {
      return jsonResponse({ success: false, error: "Course title contains disallowed script patterns." }, 400);
    }

    const cleanTitle = sanitizeString(title, 100);
    const cleanSlug = sanitizeString(slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""), 60);
    const cleanDesc = sanitizeString(description || "", 1000);
    const cleanDuration = sanitizeString(duration || "1 Month (20 Classes)", 50);
    const cleanPrice = Math.max(0, parseInt(priceInr, 10) || 0);
    const cleanCapacity = Math.max(1, Math.min(500, parseInt(capacity, 10) || 50));
    const cleanCategory = sanitizeString(category, 50);
    const cleanThumbnail = sanitizeString(thumbnailUrl, 255);

    const courseId = (data.id && typeof data.id === "string" && /^[a-zA-Z0-9_\-]{3,60}$/.test(data.id))
      ? data.id
      : ("crs_" + crypto.randomUUID().slice(0, 12));

    if (env.DB) {
      await env.DB.prepare(`
        INSERT INTO courses (
          id, title, slug, description, duration, price_inr, capacity, category, thumbnail_url, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        courseId,
        cleanTitle,
        cleanSlug,
        cleanDesc,
        cleanDuration,
        cleanPrice,
        cleanCapacity,
        cleanCategory,
        cleanThumbnail,
        isPublished ? 1 : 0
      ).run();
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "CREATE", "courses", { courseId, title: cleanTitle, priceInr: cleanPrice });

    return jsonResponse({
      success: true,
      id: courseId,
      message: "Course plan created successfully.",
      course: { id: courseId, title: cleanTitle, slug: cleanSlug, priceInr: cleanPrice, duration: cleanDuration },
    }, 201);

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestPut(context) {
  const { request, env } = context;

  try {
    const data = await request.json().catch(() => null);
    if (!data) {
      return jsonResponse({ success: false, error: "Valid JSON payload required." }, 400);
    }

    const url = new URL(request.url);
    const id = data.id || url.searchParams.get("id");
    const { title, slug, description, duration, priceInr, capacity, category, thumbnailUrl, isPublished } = data;

    if (!id || typeof id !== "string" || !/^[a-zA-Z0-9_\-]{3,60}$/.test(id)) {
      return jsonResponse({ success: false, error: "Valid Course ID is required." }, 400);
    }

    if (env.DB) {
      const updates = [];
      const params = [];
      const updatedCols = [];

      if (title !== undefined) {
        if (containsXss(title)) {
          return jsonResponse({ success: false, error: "Title contains disallowed script patterns." }, 400);
        }
        updates.push("title = ?");
        params.push(sanitizeString(title, 100));
        updatedCols.push("title");
      }
      if (slug !== undefined) {
        updates.push("slug = ?");
        params.push(sanitizeString(slug, 60));
        updatedCols.push("slug");
      }
      if (description !== undefined) {
        updates.push("description = ?");
        params.push(sanitizeString(description, 1000));
        updatedCols.push("description");
      }
      if (duration !== undefined) {
        updates.push("duration = ?");
        params.push(sanitizeString(duration, 50));
        updatedCols.push("duration");
      }
      if (priceInr !== undefined) {
        updates.push("price_inr = ?");
        params.push(Math.max(0, parseInt(priceInr, 10) || 0));
        updatedCols.push("price_inr");
      }
      if (capacity !== undefined) {
        updates.push("capacity = ?");
        params.push(Math.max(1, Math.min(500, parseInt(capacity, 10) || 50)));
        updatedCols.push("capacity");
      }
      if (category !== undefined) {
        updates.push("category = ?");
        params.push(sanitizeString(category, 50));
        updatedCols.push("category");
      }
      if (thumbnailUrl !== undefined) {
        updates.push("thumbnail_url = ?");
        params.push(sanitizeString(thumbnailUrl, 255));
        updatedCols.push("thumbnail_url");
      }
      if (isPublished !== undefined) {
        updates.push("is_published = ?");
        params.push(isPublished ? 1 : 0);
        updatedCols.push("is_published");
      }

      if (updates.length > 0) {
        // Enforce column whitelist validation (Item 9)
        validateColumnWhitelist(updatedCols, WHITELIST_COURSES_COLUMNS);

        params.push(id);
        await env.DB.prepare(`
          UPDATE courses SET ${updates.join(", ")} WHERE id = ?
        `).bind(...params).run();
      }
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "UPDATE", "courses", { id, title, priceInr });

    return jsonResponse({
      success: true,
      id,
      message: "Course updated successfully.",
    });

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestDelete(context) {
  const { request, env } = context;

  // Verify role: at least admin required to delete records
  if (context.data?.user && !hasRole(context.data.user.role, ROLES.ADMIN)) {
    return jsonResponse({
      success: false,
      error: "Forbidden: Admin privileges required to delete courses."
    }, 403, {}, request);
  }

  try {
    const url = new URL(request.url);
    let id = url.searchParams.get("id");
    if (!id) {
      const body = await request.json().catch(() => null);
      if (body && body.id) id = body.id;
    }

    if (!id || typeof id !== "string" || !/^[a-zA-Z0-9_\-]{3,60}$/.test(id)) {
      return jsonResponse({ success: false, error: "Valid Course ID is required." }, 400);
    }

    if (env.DB) {
      await env.DB.prepare("DELETE FROM courses WHERE id = ?").bind(id).run();
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "DELETE", "courses", { id });

    return jsonResponse({
      success: true,
      message: `Course ${id} deleted successfully.`,
    });

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}
