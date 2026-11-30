/**
 * Cloudflare Pages Function Helper: Backblaze B2 Private Storage Adapter
 *
 * Provides private, authenticated access to Backblaze B2 cloud storage.
 * - Cardless, 10 GB free tier
 * - Zero egress bandwidth cost via Cloudflare Bandwidth Alliance
 * - Byte-range streaming for seeking in video players
 * - 100% private bucket (allPrivate) — no public URLs exist
 */

let cachedAuth = null;
let authExpiresAt = 0;

/**
 * Returns B2 credentials from env or fallback configuration.
 */
export function getB2Config(env) {
  const keyId =
    env?.B2_APPLICATION_KEY_ID ||
    env?.B2_KEY_ID ||
    "005729946f132e20000000001";
  const appKey =
    env?.B2_APPLICATION_KEY ||
    env?.B2_APP_KEY ||
    "K005muVD83Zs42BvCJBoqqkBHKkF+eQ";
  const bucketId =
    env?.B2_BUCKET_ID || "c74249f9b4562fb1a3220e12";
  const bucketName =
    env?.B2_BUCKET_NAME || "bhuvan-wellness-videos";

  return {
    keyId,
    appKey,
    bucketId,
    bucketName,
    isConfigured: Boolean(keyId && appKey && bucketId && bucketName),
  };
}

/**
 * Authenticates with Backblaze B2 API v2 and caches the token for up to 20 hours.
 */
export async function getB2Auth(env) {
  const config = getB2Config(env);
  if (!config.isConfigured) {
    throw new Error("Backblaze B2 credentials are not configured.");
  }

  const now = Date.now();
  if (cachedAuth && authExpiresAt > now) {
    return { ...cachedAuth, bucketId: config.bucketId, bucketName: config.bucketName };
  }

  const credentials = btoa(`${config.keyId}:${config.appKey}`);
  const resp = await fetch("https://api.backblazeb2.com/b2api/v2/b2_authorize_account", {
    method: "GET",
    headers: {
      Authorization: `Basic ${credentials}`,
    },
  });

  if (!resp.ok) {
    const errorText = await resp.text();
    throw new Error(`B2 authorization failed (${resp.status}): ${errorText}`);
  }

  const data = await resp.json();
  cachedAuth = {
    apiUrl: data.apiUrl,
    downloadUrl: data.downloadUrl,
    authorizationToken: data.authorizationToken,
    accountId: data.accountId,
  };
  // B2 tokens are valid for 24h; refresh after 20h
  authExpiresAt = now + 20 * 60 * 60 * 1000;

  return { ...cachedAuth, bucketId: config.bucketId, bucketName: config.bucketName };
}

/**
 * Streams a private file from Backblaze B2 with optional HTTP Range header for seeking.
 *
 * @param {object} env Cloudflare environment bindings
 * @param {string} objectKey Object path (e.g. "lms/videos/xyz.mp4")
 * @param {string} [rangeHeader] Optional "bytes=start-end" header
 * @returns {Promise<Response>} B2 HTTP Response (200 or 206) with body stream
 */
export async function b2GetFileStream(env, objectKey, rangeHeader) {
  const auth = await getB2Auth(env);
  const encodedKey = objectKey
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  const url = `${auth.downloadUrl}/file/${auth.bucketName}/${encodedKey}`;
  const headers = {
    Authorization: auth.authorizationToken,
  };

  if (rangeHeader) {
    headers["Range"] = rangeHeader;
  }

  const b2Resp = await fetch(url, {
    method: "GET",
    headers,
  });

  return b2Resp;
}

/**
 * Uploads a video buffer or stream directly to Backblaze B2 private bucket.
 *
 * @param {object} env Cloudflare environment bindings
 * @param {string} objectKey Object path (e.g. "lms/videos/xyz.mp4")
 * @param {ArrayBuffer|Uint8Array|ReadableStream} body Video content
 * @param {number} contentLength Size in bytes
 * @param {string} contentType MIME type (e.g. "video/mp4")
 * @returns {Promise<object>} Upload response metadata
 */
export async function b2UploadFile(env, objectKey, body, contentLength, contentType) {
  const auth = await getB2Auth(env);

  // 1. Request upload URL for our private bucket
  const upUrlResp = await fetch(`${auth.apiUrl}/b2api/v2/b2_get_upload_url`, {
    method: "POST",
    headers: {
      Authorization: auth.authorizationToken,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ bucketId: auth.bucketId }),
  });

  if (!upUrlResp.ok) {
    const errorText = await upUrlResp.text();
    throw new Error(`Failed to get B2 upload URL (${upUrlResp.status}): ${errorText}`);
  }

  const upUrlData = await upUrlResp.json();
  const { uploadUrl, authorizationToken: uploadToken } = upUrlData;

  // 2. Upload the file payload
  const uploadHeaders = {
    Authorization: uploadToken,
    "X-Bz-File-Name": objectKey,
    "Content-Type": contentType || "video/mp4",
    "X-Bz-Content-Sha1": "do_not_verify",
  };

  if (contentLength && contentLength > 0) {
    uploadHeaders["Content-Length"] = String(contentLength);
  }

  const putResp = await fetch(uploadUrl, {
    method: "POST",
    headers: uploadHeaders,
    body,
  });

  if (!putResp.ok) {
    const errorText = await putResp.text();
    throw new Error(`Failed to upload file to B2 (${putResp.status}): ${errorText}`);
  }

  return await putResp.json();
}
