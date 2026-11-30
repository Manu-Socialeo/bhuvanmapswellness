/**
 * Cloudflare Worker: Registration Endpoint
 * Stores registrant details into Cloudflare D1 SQL database
 * and uploads screenshots to Cloudflare R2 bucket.
 * 
 * Production Security:
 * - Strict schema validation & sanitization (Item 7)
 * - HTML-escaping and XSS prevention (Item 8)
 * - 100% Parameterized prepared statements (Item 9)
 * - Secure file uploads with magic bytes & traversal protection (Item 13)
 * - Rate limiting (Item 11) & Dynamic CORS (Item 15)
 */

import {
  jsonResponse,
  handleOptions,
  checkRateLimit,
  rateLimitResponse,
  validateRegistrationInput,
  validateAndDecodeUpload,
  logAudit,
} from "./_utils.js";

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  // 1. Enforce IP-based rate limiting (10 registrations / 10 minutes)
  const rateLimit = checkRateLimit(request, env, {
    keyPrefix: "register",
    limit: 10,
    windowSeconds: 600,
  });

  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, request);
  }

  try {
    const rawData = await request.json().catch(() => null);
    if (!rawData) {
      return jsonResponse({
        success: false,
        error: "Malformed request. Valid JSON payload required."
      }, 400, {}, request);
    }

    // 2. Strict Schema Validation & Sanitization (Item 7 & Item 8)
    const validation = validateRegistrationInput(rawData);
    if (!validation.valid) {
      return jsonResponse({
        success: false,
        error: "Validation failed.",
        details: validation.errors
      }, 400, {}, request);
    }

    const {
      fullName,
      email,
      whatsapp,
      age,
      weight,
      gender,
      experienceLevel,
      goal,
      planId,
      planName,
      amount,
      currency,
      utrNumber,
      screenshotBase64,
      screenshotFileName
    } = validation.sanitized;

    const registrationId = "reg_" + crypto.randomUUID().slice(0, 16);
    let screenshotR2Key = null;

    // 3. Secure File Upload & Magic Bytes Inspection (Item 13)
    if (screenshotBase64) {
      const uploadResult = validateAndDecodeUpload(screenshotBase64, screenshotFileName, registrationId);
      if (!uploadResult.valid) {
        return jsonResponse({
          success: false,
          error: "Invalid payment screenshot.",
          details: [uploadResult.error]
        }, 400, {}, request);
      }

      screenshotR2Key = uploadResult.r2Key;

      if (env.STORAGE) {
        await env.STORAGE.put(screenshotR2Key, uploadResult.buffer, {
          httpMetadata: {
            contentType: uploadResult.mimeType,
            contentDisposition: `inline; filename="${uploadResult.safeFileName}"`,
            cacheControl: "private, no-cache, no-transform",
          },
          customMetadata: {
            registrationId,
            verifiedMime: uploadResult.mimeType,
            uploadedAt: new Date().toISOString(),
            utrNumber: utrNumber || "",
          }
        });
      }
    }

    // 4. 100% Parameterized Prepared Statement in Cloudflare D1 (Item 9)
    if (env.DB) {
      await env.DB.prepare(`
        INSERT INTO registrations (
          id, full_name, email, age, weight, gender, experience_level,
          whatsapp, goal, plan_id, plan_name, amount, currency,
          utr_number, screenshot_r2_key, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        registrationId,
        fullName,
        email,
        age,
        weight,
        gender,
        experienceLevel,
        whatsapp,
        goal,
        planId,
        planName,
        amount,
        currency,
        utrNumber || "",
        screenshotR2Key || "",
        "pending"
      ).run();
    }

    await logAudit(env, email, "REGISTER", "registrations", {
      registrationId,
      planId,
      amount,
      hasScreenshot: Boolean(screenshotR2Key)
    });

    return jsonResponse({
      success: true,
      registrationId,
      status: "received",
      message: "Registration successfully validated and saved.",
      whatsappGroupNotice: "You will be added to the Google Meet WhatsApp group within 48 hours."
    }, 201, {}, request);

  } catch (err) {
    return jsonResponse({
      success: false,
      error: "An internal server error occurred while processing registration.",
      message: err.message
    }, 500, {}, request);
  }
}
