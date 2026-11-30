/**
 * Cloudflare Pages Function: Admin Private Video Upload
 * Route: POST /api/admin/upload
 *
 * Protected by admin/_middleware.js (JWT + RBAC + CSRF).
 *
 * Streams an uploaded video body directly into the private R2 bucket.
 * The object key is generated server-side; clients can never choose a path.
 * Video metadata is only attached to a lesson by /api/admin/videos after the
 * object is confirmed to exist in R2.
 *
 * Limits: 100 MB per request (Cloudflare edge request-body ceiling). Larger
 * files should use multipart upload in a future iteration.
 */

import { jsonResponse, handleOptions, logAudit } from "../_utils.js";
import { b2UploadFile, getB2Config } from "../_b2.js";

const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;
const ALLOWED_TYPES = new Map([
  ["video/mp4", "mp4"],
  ["video/webm", "webm"],
  ["video/quicktime", "mov"],
]);

function generateObjectKey(ext) {
  return `lms/videos/${crypto.randomUUID().replace(/-/g, "")}.${ext}`;
}

function looksLikeVideo(firstBytes) {
  if (!firstBytes || firstBytes.length < 12) return false;

  // ISO BMFF (mp4 / mov): bytes 4..8 == 'ftyp'
  if (
    firstBytes[4] === 0x66 &&
    firstBytes[5] === 0x74 &&
    firstBytes[6] === 0x79 &&
    firstBytes[7] === 0x70
  ) {
    return true;
  }

  // WebM / Matroska: 1A 45 DF A3
  if (
    firstBytes[0] === 0x1a &&
    firstBytes[1] === 0x45 &&
    firstBytes[2] === 0xdf &&
    firstBytes[3] === 0xa3
  ) {
    return true;
  }

  return false;
}

/** Re-assemble the stream after peeking at the first chunk. */
function prependChunk(firstChunk, reader) {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(firstChunk);
    },
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      controller.enqueue(value);
    },
    cancel(reason) {
      reader.cancel(reason).catch(() => null);
    },
  });
}

export async function onRequestOptions(context) {
  return handleOptions(context.request);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const adminUser = context.data?.user;

  const b2Config = getB2Config(env);
  if (!env?.STORAGE && !b2Config.isConfigured) {
    return jsonResponse(
      {
        success: false,
        error:
          "Private video storage is not configured. Enable R2 or Backblaze B2 before uploading.",
        code: "STORAGE_NOT_CONFIGURED",
      },
      503,
      {},
      request
    );
  }

  const contentType = (request.headers.get("content-type") || "").split(";")[0].trim();
  const ext = ALLOWED_TYPES.get(contentType);
  if (!ext) {
    return jsonResponse(
      {
        success: false,
        error: "Unsupported video type. Upload MP4, WebM or MOV.",
        code: "UNSUPPORTED_TYPE",
      },
      415,
      {},
      request
    );
  }

  const declaredSize = parseInt(request.headers.get("content-length") || "0", 10);
  if (declaredSize > MAX_UPLOAD_BYTES) {
    return jsonResponse(
      {
        success: false,
        error: "Video exceeds the 100 MB upload limit.",
        code: "FILE_TOO_LARGE",
      },
      413,
      {},
      request
    );
  }

  if (!request.body) {
    return jsonResponse(
      { success: false, error: "Empty upload body." },
      400,
      {},
      request
    );
  }

  let reader;
  let first;
  try {
    reader = request.body.getReader();
    const firstRead = await reader.read();
    if (firstRead.done || !firstRead.value) {
      return jsonResponse({ success: false, error: "Empty upload body." }, 400, {}, request);
    }
    first = firstRead.value;

    if (!looksLikeVideo(first)) {
      reader.cancel().catch(() => null);
      return jsonResponse(
        {
          success: false,
          error: "File signature does not match a supported video format.",
          code: "INVALID_FILE_SIGNATURE",
        },
        415,
        {},
        request
      );
    }
  } catch (err) {
    console.error("Upload body read error:", err);
    return jsonResponse({ success: false, error: "Could not read upload." }, 400, {}, request);
  }

  const key = generateObjectKey(ext);
  const fileName = (request.headers.get("x-file-name") || `video.${ext}`)
    .replace(/[^\w.\-]/g, "_")
    .slice(0, 255);

  try {
    let uploadedSize = declaredSize;
    let storageProvider = "r2";

    if (env?.STORAGE) {
      const object = await env.STORAGE.put(key, prependChunk(first, reader), {
        httpMetadata: {
          contentType,
          contentDisposition: "inline",
        },
        customMetadata: {
          uploadedBy: adminUser?.email || "admin",
          originalName: fileName,
          uploadedAt: new Date().toISOString(),
        },
      });
      uploadedSize = object?.size || declaredSize;
      storageProvider = "r2";
    } else {
      // Re-assemble stream chunks into buffer for Backblaze B2 upload
      const chunks = [first];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }
      const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
      const fullBuffer = new Uint8Array(totalLen);
      let offset = 0;
      for (const chunk of chunks) {
        fullBuffer.set(chunk, offset);
        offset += chunk.length;
      }
      uploadedSize = totalLen;

      const b2Res = await b2UploadFile(env, key, fullBuffer, uploadedSize, contentType);
      uploadedSize = b2Res?.contentLength || uploadedSize;
      storageProvider = "backblaze_b2";
    }

    await logAudit(env, adminUser?.email || "admin", "UPLOAD_LESSON_VIDEO", storageProvider, {
      key,
      size: uploadedSize,
      contentType,
      storageProvider,
    });

    return jsonResponse(
      {
        success: true,
        key,
        size: uploadedSize,
        mime_type: contentType,
        original_filename: fileName,
        storage_provider: storageProvider,
        message:
          "Uploaded to private storage. Attach this key to a lesson to publish it.",
      },
      201,
      {},
      request
    );
  } catch (err) {
    console.error("Video upload error:", err);
    return jsonResponse(
      { success: false, error: "Upload to private storage failed. Please retry." },
      500,
      {},
      request
    );
  }
}
