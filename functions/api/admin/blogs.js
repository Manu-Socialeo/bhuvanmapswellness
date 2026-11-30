/**
 * Cloudflare Worker / Pages Function: Admin Blog & Editorial CMS Management (CRUD)
 * Route: /api/admin/blogs
 */

import {
  jsonResponse,
  handleOptions,
  logAudit,
  hasRole,
  ROLES,
  sanitizeString,
  containsXss,
  sanitizeBlogContent,
  validateColumnWhitelist,
  WHITELIST_BLOG_POSTS_COLUMNS,
} from "../_utils.js";

export async function onRequestOptions() {
  return handleOptions();
}

const DEFAULT_BLOGS = [
  {
    id: "post_01",
    title: "The Power of Brahma Muhurta: Why Practicing Yoga at 5:45 AM Transforms Your Day",
    slug: "power-of-brahma-muhurta-morning-yoga",
    excerpt: "Discover how the predawn hours between 4:00 AM and 6:00 AM create optimal synchronization between the nervous system and circadian rhythms.",
    content: "In traditional Indian Yogic science, the hours preceding sunrise are known as Brahma Muhurta (the creator's hour). During this period, the atmosphere contains higher concentrations of nascent oxygen and ambient serenity. When we begin our practice at 5:45 AM IST, the mind is naturally calm, devoid of the daily sensory bombardment of notifications and work pressure.\n\n### 1. Nervous System Regulation\nEarly morning movement activates the parasympathetic tone while gently elevating cortisol in its natural morning peak. This prevents daytime lethargy and reduces evening insomnia.\n\n### 2. Spine Decompression\nAfter 7-8 hours of horizontal rest, spinal discs are fully hydrated. Gentle Surya Namaskar and cat-cow transitions mobilize the synovial fluid, relieving lower back stiffness before you sit at a desk.\n\nJoin our live Google Meet batch every weekday at 5:45 AM IST to experience this transformation firsthand.",
    featuredImage: "/images/hero/hero_meditation.jpg",
    author: "Bhuvan H L",
    category: "Yogic Living & Sleep",
    tags: "Morning Routine, Brahma Muhurta, Circadian Rhythm, Energy",
    readTime: "4 min read",
    metaTitle: "Why Morning Yoga at 5:45 AM Changes Everything | Bhuvan Maps Wellness",
    metaDescription: "Explore the scientific and yogic reasons to practice early morning yoga with Mysuru certified instructor Bhuvan H L.",
    keywords: "morning yoga, brahma muhurta, mysore yoga, online yoga classes",
    isPublished: true,
    publishedAt: "2026-11-01T05:45:00Z",
    createdAt: "2026-11-01T05:00:00Z",
    updatedAt: "2026-11-01T05:00:00Z",
  },
  {
    id: "post_02",
    title: "Correcting Forward Head Posture & Desk Slump Through Classical Hatha Yoga",
    slug: "correcting-forward-head-posture-hatha-yoga",
    excerpt: "Modern desk work leads to chronic neck strain and rounded shoulders. Here are three restorative postures to realign your cervical spine.",
    content: "Prolonged smartphone and laptop usage forces the head forward by 2 to 3 inches, multiplying the effective weight on the cervical spine from 5 kg to upwards of 20 kg. Over months, this manifests as tension headaches, upper back burning, and shallow breathing.\n\n### Posture 1: Bhujangasana (Gentle Cobra with Scapular Retraction)\nBy drawing the shoulders away from the ears and engaging the rhomboids, Bhujangasana strengthens the mid-thoracic extensors and gently opens the pectoralis minor.\n\n### Posture 2: Setu Bandhasana (Supported Bridge Pose)\nBridge pose opens the hip flexors shortened by prolonged sitting while simultaneously expanding the chest cavity and encouraging diaphragmatic inhalation.\n\n### Posture 3: Gomukhasana Arms\nReverses shoulder internal rotation and restores healthy mobility in the rotator cuff.\n\nIn our daily 5:45 AM classes, we incorporate targeted biomechanical corrections tailored to each practitioner.",
    featuredImage: "/images/classes/hatha.jpg",
    author: "Bhuvan H L",
    category: "Asana & Alignment",
    tags: "Posture Correction, Hatha Yoga, Desk Health, Spine",
    readTime: "5 min read",
    metaTitle: "Fix Forward Head Posture with Classical Hatha Yoga | Bhuvan Maps Wellness",
    metaDescription: "Learn how classical Hatha yoga reverses tech neck and thoracic kyphosis with Bhuvan H L.",
    keywords: "posture correction yoga, tech neck, desk slump, hatha yoga mysuru",
    isPublished: true,
    publishedAt: "2026-11-03T05:45:00Z",
    createdAt: "2026-11-03T05:00:00Z",
    updatedAt: "2026-11-03T05:00:00Z",
  },
  {
    id: "post_03",
    title: "Yoga Nidra: The Conscious Deep Sleep That Replaces 3 Hours of Lost Rest",
    slug: "yoga-nidra-conscious-sleep-restoration",
    excerpt: "Explore the neuroscience of hypnagogic alpha and theta brainwave states during guided systematic body scan and breath awareness.",
    content: "In a world fraught with screen fatigue and hyper-stimulated nervous systems, ordinary sleep is often restless. Yoga Nidra—often translated as psychic sleep—is an ancient tantric technique where the body is relaxed while consciousness remains awake.\n\nDuring a 30-minute session, practitioners systematically navigate sensory withdrawal (Pratyahara) through the Koshas (energy sheaths). Brainwaves transition from beta (active thinking) to alpha (calm alertness) and deep theta (cellular repair). Studies indicate a 30-minute Yoga Nidra session can produce physiological rest equivalent to several hours of conventional sleep.\n\nWe practice guided Yoga Nidra at the conclusion of every week in our morning batch.",
    featuredImage: "/images/classes/nidra.jpg",
    author: "Bhuvan H L",
    category: "Pranayama & Breath",
    tags: "Yoga Nidra, Deep Sleep, Stress Relief, Meditation",
    readTime: "6 min read",
    metaTitle: "Yoga Nidra: The Science of Conscious Deep Sleep | Bhuvan Maps Wellness",
    metaDescription: "Understand the restorative benefits of Yoga Nidra for anxiety, insomnia, and deep cellular healing.",
    keywords: "yoga nidra, insomnia yoga, psychic sleep, meditation mysuru",
    isPublished: true,
    publishedAt: "2026-11-05T05:45:00Z",
    createdAt: "2026-11-05T05:00:00Z",
    updatedAt: "2026-11-05T05:00:00Z",
  }
];

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const statusFilter = url.searchParams.get("status") || "all";
  const categoryFilter = url.searchParams.get("category") || "all";
  const search = (url.searchParams.get("search") || "").trim().toLowerCase();
  const limit = parseInt(url.searchParams.get("limit") || "50", 10);
  const offset = parseInt(url.searchParams.get("offset") || "0", 10);

  try {
    let posts = [];
    let categories = [];

    if (env.DB) {
      try {
        let whereClauses = [];
        let params = [];

        if (statusFilter === "published") {
          whereClauses.push("is_published = 1");
        } else if (statusFilter === "draft") {
          whereClauses.push("is_published = 0");
        }

        if (categoryFilter !== "all") {
          whereClauses.push("category = ?");
          params.push(categoryFilter);
        }

        if (search) {
          whereClauses.push("(LOWER(title) LIKE ? OR LOWER(excerpt) LIKE ? OR LOWER(tags) LIKE ?)");
          const s = `%${search}%`;
          params.push(s, s, s);
        }

        const whereSql = whereClauses.length > 0 ? "WHERE " + whereClauses.join(" AND ") : "";

        const { results } = await env.DB.prepare(`
          SELECT * FROM blog_posts
          ${whereSql}
          ORDER BY created_at DESC
          LIMIT ? OFFSET ?
        `).bind(...params, limit, offset).all();

        if (results && results.length > 0) {
          posts = results.map(p => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            excerpt: p.excerpt,
            content: p.content,
            featuredImage: p.featured_image,
            author: p.author,
            category: p.category,
            tags: p.tags,
            readTime: p.read_time,
            metaTitle: p.meta_title,
            metaDescription: p.meta_description,
            keywords: p.keywords,
            isPublished: Boolean(p.is_published),
            publishedAt: p.published_at,
            createdAt: p.created_at,
            updatedAt: p.updated_at,
          }));
        }

        const { results: catResults } = await env.DB.prepare(
          "SELECT * FROM blog_categories ORDER BY name ASC"
        ).all().catch(() => ({ results: [] }));

        if (catResults) categories = catResults;

      } catch (dbErr) {
        console.warn("DB query error in admin blogs GET:", dbErr.message);
      }
    }

    if (posts.length === 0) {
      posts = DEFAULT_BLOGS.filter(p => {
        if (statusFilter === "published" && !p.isPublished) return false;
        if (statusFilter === "draft" && p.isPublished) return false;
        if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
        if (search) {
          const combined = `${p.title} ${p.excerpt} ${p.tags}`.toLowerCase();
          if (!combined.includes(search)) return false;
        }
        return true;
      });
    }

    if (categories.length === 0) {
      categories = [
        { id: "cat_asana", name: "Asana & Alignment", slug: "asana-alignment", count: 2 },
        { id: "cat_pranayama", name: "Pranayama & Breath", slug: "pranayama-breath", count: 1 },
        { id: "cat_lifestyle", name: "Yogic Living & Sleep", slug: "yogic-living", count: 1 },
      ];
    }

    return jsonResponse({
      success: true,
      posts,
      categories,
      count: posts.length,
      source: env.DB && posts.length > 0 ? "Cloudflare D1" : "Edge Fallback",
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
      excerpt,
      content,
      featuredImage = "/images/hero/hero_meditation.jpg",
      author = "Bhuvan H L",
      category = "Asana & Alignment",
      tags = "",
      metaTitle,
      metaDescription,
      keywords,
      isPublished = true,
    } = data;

    if (!title || !content) {
      return jsonResponse({ success: false, error: "Post title and content are required." }, 400);
    }

    if (containsXss(title) || containsXss(author)) {
      return jsonResponse({ success: false, error: "Blog post title or author contains disallowed script patterns." }, 400);
    }

    const id = "post_" + crypto.randomUUID().slice(0, 12);
    const postSlug = sanitizeString(slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""), 80);
    const cleanTitle = sanitizeString(title, 150);
    const cleanExcerpt = sanitizeString(excerpt || content.slice(0, 160) + "...", 300);
    // Sanitize rich content against script injection, event handlers, and malicious tags (Item 8)
    const cleanContent = sanitizeBlogContent(content);
    const cleanImage = sanitizeString(featuredImage, 255);
    const cleanAuthor = sanitizeString(author, 100);
    const cleanCategory = sanitizeString(category, 50);
    const cleanTags = sanitizeString(tags, 255);
    const cleanMetaTitle = sanitizeString(metaTitle || `${cleanTitle} | Bhuvan Maps Wellness`, 150);
    const cleanMetaDesc = sanitizeString(metaDescription || cleanExcerpt, 300);
    const cleanKeywords = sanitizeString(keywords || tags, 255);
    
    // Estimate read time
    const wordCount = cleanContent.split(/\s+/).length;
    const readTime = `${Math.max(1, Math.ceil(wordCount / 200))} min read`;

    const now = new Date().toISOString();

    if (env.DB) {
      await env.DB.prepare(`
        INSERT INTO blog_posts (
          id, title, slug, excerpt, content, featured_image, author, category, tags,
          read_time, meta_title, meta_description, keywords, is_published, published_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id,
        cleanTitle,
        postSlug,
        cleanExcerpt,
        cleanContent,
        cleanImage,
        cleanAuthor,
        cleanCategory,
        cleanTags,
        readTime,
        cleanMetaTitle,
        cleanMetaDesc,
        cleanKeywords,
        isPublished ? 1 : 0,
        isPublished ? now : null,
        now,
        now
      ).run();

      // Update category post count
      await env.DB.prepare(
        "UPDATE blog_categories SET count = count + 1 WHERE name = ?"
      ).bind(cleanCategory).run().catch(() => null);
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "CREATE", "blog_posts", { id, title: cleanTitle, slug: postSlug });

    return jsonResponse({
      success: true,
      id,
      slug: postSlug,
      message: "Blog post published successfully.",
      post: { id, title: cleanTitle, slug: postSlug, category: cleanCategory, readTime, isPublished },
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
    const { title, slug, excerpt, content, featuredImage, author, category, tags, isPublished, metaTitle, metaDescription, keywords } = data;

    if (!id || typeof id !== "string" || !/^[a-zA-Z0-9_\-]{3,60}$/.test(id)) {
      return jsonResponse({ success: false, error: "Valid Post ID is required." }, 400);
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
        params.push(sanitizeString(title, 150));
        updatedCols.push("title");
      }
      if (slug !== undefined) {
        updates.push("slug = ?");
        params.push(sanitizeString(slug, 80));
        updatedCols.push("slug");
      }
      if (excerpt !== undefined) {
        updates.push("excerpt = ?");
        params.push(sanitizeString(excerpt, 300));
        updatedCols.push("excerpt");
      }
      if (content !== undefined) {
        const cleanContent = sanitizeBlogContent(content);
        updates.push("content = ?");
        params.push(cleanContent);
        updatedCols.push("content");
        const words = cleanContent.split(/\s+/).length;
        updates.push("read_time = ?");
        params.push(`${Math.max(1, Math.ceil(words / 200))} min read`);
        updatedCols.push("read_time");
      }
      if (featuredImage !== undefined) {
        updates.push("featured_image = ?");
        params.push(sanitizeString(featuredImage, 255));
        updatedCols.push("featured_image");
      }
      if (author !== undefined) {
        updates.push("author = ?");
        params.push(sanitizeString(author, 100));
        updatedCols.push("author");
      }
      if (category !== undefined) {
        updates.push("category = ?");
        params.push(sanitizeString(category, 50));
        updatedCols.push("category");
      }
      if (tags !== undefined) {
        updates.push("tags = ?");
        params.push(sanitizeString(tags, 255));
        updatedCols.push("tags");
      }
      if (isPublished !== undefined) {
        updates.push("is_published = ?");
        params.push(isPublished ? 1 : 0);
        updatedCols.push("is_published");
        if (isPublished) {
          updates.push("published_at = CURRENT_TIMESTAMP");
          updatedCols.push("published_at");
        }
      }
      if (metaTitle !== undefined) {
        updates.push("meta_title = ?");
        params.push(sanitizeString(metaTitle, 150));
        updatedCols.push("meta_title");
      }
      if (metaDescription !== undefined) {
        updates.push("meta_description = ?");
        params.push(sanitizeString(metaDescription, 300));
        updatedCols.push("meta_description");
      }
      if (keywords !== undefined) {
        updates.push("keywords = ?");
        params.push(sanitizeString(keywords, 255));
        updatedCols.push("keywords");
      }

      updates.push("updated_at = CURRENT_TIMESTAMP");
      updatedCols.push("updated_at");

      if (updates.length > 0) {
        // Enforce column whitelist validation (Item 9)
        validateColumnWhitelist(updatedCols, WHITELIST_BLOG_POSTS_COLUMNS);

        params.push(id);
        await env.DB.prepare(`UPDATE blog_posts SET ${updates.join(", ")} WHERE id = ?`).bind(...params).run();
      }
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "UPDATE", "blog_posts", { id, title });

    return jsonResponse({
      success: true,
      id,
      message: "Blog post updated successfully.",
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
      error: "Forbidden: Admin privileges required to delete blog posts."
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
      return jsonResponse({ success: false, error: "Valid Post ID is required." }, 400);
    }

    if (env.DB) {
      await env.DB.prepare("DELETE FROM blog_posts WHERE id = ?").bind(id).run();
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "DELETE", "blog_posts", { id });

    return jsonResponse({ success: true, message: `Blog post ${id} deleted successfully.` });

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}
