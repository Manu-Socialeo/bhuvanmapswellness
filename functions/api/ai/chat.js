/**
 * Cloudflare Worker: AI Yogic Assistant
 * Powered by Groq (ultra-low latency Llama 3.3) & Cloudflare Workers AI fallback.
 * 
 * Production Security:
 * - Anti-XSS Sanitization & Prompt Hygiene (Item 8)
 * - 100% Parameterized D1 logging (Item 9)
 * - IP-based sliding-window rate limiting (20 requests / min per IP)
 * - Strict CSRF verification (via _middleware.js)
 * - Dynamic Strict CORS
 */

import {
  jsonResponse,
  handleOptions,
  checkRateLimit,
  rateLimitResponse,
  containsXss,
  escapeHtml,
  sanitizeString,
} from "../_utils.js";

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  // 1. Enforce IP-based rate limiting (20 requests / min)
  const rateLimit = checkRateLimit(request, env, {
    keyPrefix: "ai_chat",
    limit: 20,
    windowSeconds: 60,
  });

  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, request);
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return jsonResponse({ error: "Malformed request. Valid JSON required." }, 400, {}, request);
    }

    const { question, history = [] } = body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return jsonResponse({ error: "A valid question string is required." }, 400, {}, request);
    }

    // 2. Anti-XSS and Prompt Injection Hygiene (Item 8)
    if (containsXss(question)) {
      return jsonResponse({
        error: "Message rejected: Script tags, inline event handlers, and javascript: URIs are prohibited."
      }, 400, {}, request);
    }

    const cleanQuestion = question.trim().slice(0, 1000);

    // Sanitize conversation history
    const safeHistory = [];
    if (Array.isArray(history)) {
      for (const item of history.slice(-6)) {
        if (item && typeof item === "object" && typeof item.content === "string") {
          const role = item.role === "assistant" ? "assistant" : "user";
          if (!containsXss(item.content)) {
            safeHistory.push({
              role,
              content: item.content.slice(0, 1000)
            });
          }
        }
      }
    }

    const systemPrompt = `You are the authentic AI Yogic Guide for Bhuvan Maps Wellness.
Founder & Instructor: Bhuvan H L, Certified 500-hour YTTC Yoga Instructor from Yoga with Srinatha Mysuru, with 2 plus years athletic conditioning, posture correction, and fitness experience.
Studio & Tradition: Authentic Mysore classical yoga tradition based in Mysuru, Karnataka, India (Hatha, Ashtanga, Pranayama, restorative Yoga Nidra).
Live Morning Batch: Google Meet live interactive classes every Monday to Friday from 5:45 AM to 6:45 AM IST with real-time posture adjustments and alignment feedback.
Pricing Plans (2026 50% New Year Offer):
- 1-Month Live Google Meet: ₹2,000/- (discounted from ₹4,000) - 20 live sessions, WhatsApp student group.
- 3-Month Transformation: ₹5,000/- (₹1,667/mo, saves 60%) - 60+ live sessions, 24/7 LMS Video Vault access, nutrition & lifestyle consultation.
- 6-Month Mastery VIP: ₹8,000/- (₹1,333/mo, VIP tier) - full access, 24/7 LMS Vault, personal monthly 1-on-1 posture review directly with Bhuvan.
- Alternative Days & Custom 1-on-1 Transformation plans also available upon WhatsApp inquiry.
Payment Gateway (YouPI-PG): Zero-fee UPI direct settlement to VPA: bhuvanhl2000-2@okhdfcbank (GPay, PhonePe, Paytm) or Canara Bank A/C: 17162010035300, IFSC: CNRB0011716, Holder: BHUVAN H L.
LMS Video Vault: 24/7 protected streaming recordings of classes, pranayama, and restorative yoga nidra.
Knowledge & Resources: Workshop Gallery & 20 published research journal articles on yoga anatomy, pranayama physiology, and spinal health.
Direct Support: WhatsApp +91 63642 15251, Email: bhuvanyoga@bhuvanmapswellness.com.
Style: Warm, respectful, serene, natural yogic tone. Always start with 'Hari Om! 🕉️'. Format with clean bullet points and actionable suggestions.`;

    let finalAnswer = "";
    let engineUsed = "Edge Native Routine";

    // 1. Try Groq for ultra-fast response
    if (env.GROQ_API_KEY) {
      try {
        const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.GROQ_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: env.GROQ_MODEL || "llama-3.3-70b-versatile",
            messages: [
              { role: "system", content: systemPrompt },
              ...safeHistory,
              { role: "user", content: cleanQuestion }
            ],
            temperature: 0.6,
            max_tokens: 400
          })
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          finalAnswer = groqData.choices?.[0]?.message?.content || "";
          engineUsed = "Groq (Llama 3.3 70B Versatile)";
        }
      } catch (groqErr) {
        console.warn("Groq API error fallback:", groqErr.message);
      }
    }

    // 2. Try Cloudflare Workers AI (Native Edge Binding)
    if (!finalAnswer && env.AI) {
      try {
        const aiRes = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: cleanQuestion }
          ]
        });
        finalAnswer = aiRes?.response || "";
        engineUsed = "Cloudflare Workers AI (@cf/meta/llama-3.1-8b-instruct)";
      } catch (aiErr) {
        console.warn("Workers AI error fallback:", aiErr.message);
      }
    }

    // 3. Fallback response
    if (!finalAnswer) {
      finalAnswer = "Hari Om 🕉️ Welcome to Bhuvan Maps Wellness. Morning batch classes are held Monday through Friday, 5:45 AM to 6:45 AM IST on Google Meet. Our current 2026 offer is 50% off! How can Bhuvan assist your yoga journey today?";
    }

    // 4. Safe Parameterized D1 Log Entry (Item 9)
    if (env.DB) {
      try {
        const convId = "conv_" + crypto.randomUUID().slice(0, 12);
        await env.DB.prepare(`
          INSERT INTO ai_conversations (id, user_id, prompt, response, engine_used, tokens_used)
          VALUES (?, ?, ?, ?, ?, ?)
        `).bind(
          convId,
          "guest",
          cleanQuestion,
          finalAnswer.slice(0, 2000),
          engineUsed,
          Math.ceil((cleanQuestion.length + finalAnswer.length) / 4)
        ).run();
      } catch (logErr) {
        console.warn("AI conversation log skipped:", logErr.message);
      }
    }

    return jsonResponse({
      answer: finalAnswer,
      engine: engineUsed
    }, 200, {}, request);

  } catch (err) {
    const isProd = env.NODE_ENV === "production" || env.ENVIRONMENT === "production";
    return jsonResponse({
      error: "Failed to process question.",
      message: isProd ? "Unable to complete AI assistant response at this time." : err.message
    }, 500, {}, request);
  }
}
