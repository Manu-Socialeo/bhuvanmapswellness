/**
 * Cloudflare Worker / Pages Function: Admin Automations & Workflow Triggers (CRUD)
 * Route: /api/admin/automations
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
  WHITELIST_AUTOMATIONS_COLUMNS,
} from "../_utils.js";

export async function onRequestOptions() {
  return handleOptions();
}

const DEFAULT_AUTOMATIONS = [
  {
    id: "auto_01",
    triggerEvent: "registration_created",
    actionType: "send_whatsapp",
    title: "Instant WhatsApp Welcome on Registration",
    description: "Sends immediate WhatsApp acknowledgement with bank details and UTR submission instructions.",
    config: {
      template: "welcome_pending",
      message: "Hari Om {{fullName}}! Your registration for {{planName}} has been received. Please share your payment UTR for instant verification.",
      autoSend: true,
    },
    isActive: true,
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "auto_02",
    triggerEvent: "payment_verified",
    actionType: "send_meet_pass",
    title: "Automated Google Meet Pass & WhatsApp Community Invite",
    description: "Dispatched the second an admin or Gemini Vision confirms payment.",
    config: {
      template: "meet_access_granted",
      includeMeetLink: true,
      whatsappGroupInvite: true,
      generateInvoicePdf: true,
    },
    isActive: true,
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "auto_03",
    triggerEvent: "class_reminder_1hr",
    actionType: "send_whatsapp",
    title: "Morning 4:45 AM Wake-Up & Mat Reminder",
    description: "Sends reminder message 60 minutes prior to 5:45 AM IST start.",
    config: {
      template: "class_reminder",
      message: "Hari Om! Morning yoga starts in 60 minutes (5:45 AM IST). Prepare your mat and join: {{meetLink}}",
      leadMinutes: 60,
    },
    isActive: true,
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "auto_04",
    triggerEvent: "plan_expiring_3days",
    actionType: "send_whatsapp",
    title: "Plan Renewal & Sadhana Continuity Notice",
    description: "Sends gentle renewal reminder with 50% discount continuity code 3 days before expiry.",
    config: {
      template: "renewal_reminder",
      message: "Namaste {{fullName}}, your current yoga cycle concludes in 3 days. Renew now to maintain your daily morning rhythm.",
      leadDays: 3,
    },
    isActive: false,
    createdAt: "2026-01-01T00:00:00Z",
  }
];

export async function onRequestGet(context) {
  const { env } = context;

  try {
    let automations = [];

    if (env.DB) {
      try {
        const { results } = await env.DB.prepare(`
          SELECT * FROM automations ORDER BY created_at ASC
        `).all();

        if (results && results.length > 0) {
          automations = results.map(a => {
            let parsedConfig = {};
            try {
              parsedConfig = JSON.parse(a.config_json);
            } catch (e) {
              parsedConfig = { raw: a.config_json };
            }

            return {
              id: a.id,
              triggerEvent: a.trigger_event,
              actionType: a.action_type,
              config: parsedConfig,
              isActive: Boolean(a.is_active),
              createdAt: a.created_at,
            };
          });
        }
      } catch (dbErr) {
        console.warn("DB query error in automations GET:", dbErr.message);
      }
    }

    if (automations.length === 0) {
      automations = DEFAULT_AUTOMATIONS;
    }

    return jsonResponse({
      success: true,
      automations,
      count: automations.length,
      source: env.DB && automations !== DEFAULT_AUTOMATIONS ? "Cloudflare D1" : "Edge Fallback",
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

    const { triggerEvent, actionType, config = {}, isActive = true } = data;

    if (!triggerEvent || !actionType) {
      return jsonResponse({ success: false, error: "triggerEvent and actionType are required." }, 400);
    }

    const cleanTrigger = sanitizeString(triggerEvent, 50);
    const cleanAction = sanitizeString(actionType, 50);
    const id = "auto_" + crypto.randomUUID().slice(0, 12);
    const configJson = typeof config === "object" ? JSON.stringify(config) : String(config);

    if (env.DB) {
      await env.DB.prepare(`
        INSERT INTO automations (id, trigger_event, action_type, config_json, is_active)
        VALUES (?, ?, ?, ?, ?)
      `).bind(id, cleanTrigger, cleanAction, configJson, isActive ? 1 : 0).run();
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "CREATE", "automations", { id, triggerEvent: cleanTrigger, actionType: cleanAction });

    return jsonResponse({
      success: true,
      id,
      message: "Automation rule created successfully.",
      automation: { id, triggerEvent: cleanTrigger, actionType: cleanAction, config, isActive },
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

    const { id, isActive, triggerEvent, actionType, config } = data;

    if (!id || typeof id !== "string" || !/^[a-zA-Z0-9_\-]{3,60}$/.test(id)) {
      return jsonResponse({ success: false, error: "Valid Automation ID is required." }, 400);
    }

    if (env.DB) {
      const updates = [];
      const params = [];
      const updatedCols = [];

      if (isActive !== undefined) {
        updates.push("is_active = ?");
        params.push(isActive ? 1 : 0);
        updatedCols.push("is_active");
      }
      if (triggerEvent !== undefined) {
        updates.push("trigger_event = ?");
        params.push(sanitizeString(triggerEvent, 50));
        updatedCols.push("trigger_event");
      }
      if (actionType !== undefined) {
        updates.push("action_type = ?");
        params.push(sanitizeString(actionType, 50));
        updatedCols.push("action_type");
      }
      if (config !== undefined) {
        updates.push("config_json = ?");
        params.push(typeof config === "object" ? JSON.stringify(config) : String(config));
        updatedCols.push("config_json");
      }

      if (updates.length > 0) {
        // Enforce column whitelist validation (Item 9)
        validateColumnWhitelist(updatedCols, WHITELIST_AUTOMATIONS_COLUMNS);

        params.push(id);
        await env.DB.prepare(`
          UPDATE automations SET ${updates.join(", ")} WHERE id = ?
        `).bind(...params).run();
      }
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "UPDATE", "automations", { id, isActive });

    return jsonResponse({
      success: true,
      id,
      message: "Automation workflow updated successfully.",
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
      error: "Forbidden: Admin privileges required to delete automations."
    }, 403, {}, request);
  }

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id || typeof id !== "string" || !/^[a-zA-Z0-9_\-]{3,60}$/.test(id)) {
      return jsonResponse({ success: false, error: "Valid Automation ID is required." }, 400);
    }

    if (env.DB) {
      await env.DB.prepare("DELETE FROM automations WHERE id = ?").bind(id).run();
    }

    const adminUser = context.data?.user?.email || "admin";
    await logAudit(env, adminUser, "DELETE", "automations", { id });

    return jsonResponse({ success: true, message: `Automation ${id} deleted successfully.` });

  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}
