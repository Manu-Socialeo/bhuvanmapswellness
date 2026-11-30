/**
 * Cloudflare Worker / Pages Function: Admin Studio & Payment Settings
 * Route: /api/admin/settings
 */

import { jsonResponse, handleOptions, logAudit, hasRole, ROLES } from "../_utils.js";

export async function onRequestOptions() {
  return handleOptions();
}

const DEFAULT_SETTINGS = {
  general: {
    studioName: "Bhuvan Maps Wellness",
    tagline: "Authentic Mysuru Yogic Wisdom & Holistic Living",
    instructor: "Bhuvan H L",
    credentials: "Certified 500-hour YTTC Yoga Instructor, Yoga with Srinatha Mysuru",
    instructorEmail: "socialeopvtltd@gmail.com",
    whatsapp: "+919901874290",
    supportHours: "05:30 AM - 08:00 PM IST",
    batchTime: "05:45 AM - 06:45 AM IST (Monday to Friday)",
    defaultMeetLink: "https://meet.google.com/qmv-bhuvan-yoga",
    currency: "INR",
  },
  payment: {
    gateway: "YouPI-PG (Zero Fee UPI)",
    payeeVpa: "bhuvanhl2000@okaxis",
    payeeName: "BHUVAN H L",
    bankName: "Canara Bank",
    bankAccount: "17162010035300",
    bankIfsc: "CNRB0011716",
    autoVerifyOcr: true,
    requireScreenshot: true,
    allowInternationalCards: true,
  },
  notifications: {
    whatsappConfirmation: true,
    emailReceipts: true,
    classReminders: true,
    reminderLeadTimeMinutes: 60,
    dailySummaryToAdmin: true,
  },
  plans: {
    month1PriceInr: 2000,
    month3PriceInr: 5000,
    month6PriceInr: 8000,
    discountActive: true,
    discountPercent: 50,
  }
};

const ALLOWED_SETTING_KEYS = new Set(["general", "payment", "notifications", "plans", "cms", "studio"]);

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const targetKey = url.searchParams.get("key");

  if (targetKey && !ALLOWED_SETTING_KEYS.has(targetKey)) {
    return jsonResponse({ success: false, error: "Invalid settings key requested." }, 400, {}, request);
  }

  try {
    let settings = {};

    if (env.DB) {
      try {
        let query = "SELECT key, value_json, updated_at FROM settings";
        let params = [];
        if (targetKey) {
          query += " WHERE key = ?";
          params.push(targetKey);
        }
        const { results } = await env.DB.prepare(query).bind(...params).all();

        if (results && results.length > 0) {
          results.forEach(row => {
            try {
              settings[row.key] = JSON.parse(row.value_json);
            } catch (e) {
              settings[row.key] = row.value_json;
            }
          });
        }
      } catch (dbErr) {
        console.warn("DB query error in settings GET:", dbErr.message);
      }
    }

    // Merge with defaults
    const merged = {
      ...DEFAULT_SETTINGS,
      ...settings,
    };

    const finalOutput = targetKey ? (merged[targetKey] || {}) : merged;

    return jsonResponse({
      success: true,
      settings: finalOutput,
      source: env.DB && Object.keys(settings).length > 0 ? "Cloudflare D1" : "Edge Fallback",
    });

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;

  // Defense-in-depth: Verify superadmin role
  if (context.data?.user && !hasRole(context.data.user.role, ROLES.SUPERADMIN)) {
    return jsonResponse({
      success: false,
      error: "Forbidden: Superadmin privileges required to modify studio settings."
    }, 403, {}, request);
  }

  try {
    const data = await request.json().catch(() => ({}));
    const { key, value } = data;

    if (!key || value === undefined) {
      return jsonResponse({ success: false, error: "Settings 'key' and 'value' are required." }, 400, {}, request);
    }

    if (!ALLOWED_SETTING_KEYS.has(key)) {
      return jsonResponse({ success: false, error: "Invalid settings key specified." }, 400, {}, request);
    }

    const valueJson = typeof value === "object" ? JSON.stringify(value) : String(value);

    if (env.DB) {
      await env.DB.prepare(`
        INSERT INTO settings (key, value_json, updated_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = CURRENT_TIMESTAMP
      `).bind(key, valueJson).run();
    }

    const userEmail = context.data?.user?.email || "admin";
    await logAudit(env, userEmail, "UPDATE_SETTINGS", "settings", { key });

    return jsonResponse({
      success: true,
      key,
      message: `Settings for '${key}' updated successfully.`,
    }, 200, {}, request);

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500, {}, request);
  }
}

export const onRequestPut = onRequestPost;
