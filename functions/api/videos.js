/**
 * Cloudflare Worker: LMS Video Library Endpoint
 * Fetches and manages member class recordings from Cloudflare D1 & R2.
 */

import { jsonResponse, handleOptions } from "./_utils.js";

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

export async function onRequestGet(context) {
  const { request, env } = context;

  try {
    if (env.DB) {
      const { results } = await env.DB.prepare(`
        SELECT * FROM lms_videos WHERE is_published = 1 ORDER BY order_index ASC, created_at DESC
      `).all();

      if (results && results.length > 0) {
        return jsonResponse({ success: true, videos: results, source: "Cloudflare D1" }, 200, {}, request);
      }
    }

    // Default seed catalog
    return jsonResponse({
      success: true,
      videos: [
        {
          id: "vid_01",
          title: "Morning Sun Salutation & Pranayama Awakening",
          category: "daily",
          duration: "45 mins",
          level: "All Levels",
          videoUrl: "https://www.youtube.com/embed/v7AYKMP6rOE",
          description: "Full morning awakening sequence focusing on breath synchronization and Surya Namaskar variations."
        },
        {
          id: "vid_02",
          title: "Deep Hatha Hip Opening & Posture Alignment",
          category: "hatha",
          duration: "55 mins",
          level: "Beginner / Intermediate",
          videoUrl: "https://www.youtube.com/embed/sTANio_2E0Q",
          description: "Comprehensive release for tight hips, lower back compression, and pelvic balance as practiced in Mysore tradition."
        }
      ],
      source: "Edge Seed"
    }, 200, {}, request);

  } catch (err) {
    return jsonResponse({ error: err.message }, 500, {}, request);
  }
}
