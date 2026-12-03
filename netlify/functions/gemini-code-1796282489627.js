const { getStore } = require("@netlify/blobs");
const crypto = require("crypto");

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createBlobStore(name) {
  const siteID = process.env.NETLIFY_SITE_ID || process.env.SITE_ID;
  const token = process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_API_TOKEN;
  if (siteID && token) {
    return getStore({ name, siteID, token });
  }
  return getStore(name);
}

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  };

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ ok: false, error: "Method Not Allowed" }) };
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (e) {
    return { statusCode: 400, headers, body: JSON.stringify({ ok: false, error: "JSON 格式錯誤" }) };
  }

  const expectedUser = process.env.SYNC_USER || "";
  const expectedPass = process.env.SYNC_PASS || "";
  if (!expectedUser || !expectedPass) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ ok: false, error: "尚未在 Netlify 設定 SYNC_USER / SYNC_PASS 環境變數" })
    };
  }

  const user = String(body.user || "").trim();
  const pass = String(body.pass || "");
  if (!safeEqual(user, expectedUser) || !safeEqual(pass, expectedPass)) {
    return { statusCode: 401, headers, body: JSON.stringify({ ok: false, error: "帳號或密碼錯誤" }) };
  }

  try {
    const store = createBlobStore("drone-quiz-progress");
    const blobKey = `user_${crypto.createHash("sha256").update(user).digest("hex").slice(0, 16)}`;

    if (body.action === "load") {
      const payload = await store.get(blobKey, { type: "json" });
      if (!payload) {
        return { statusCode: 200, headers, body: JSON.stringify({ ok: true, found: false }) };
      }
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true, found: true, payload }) };
    }

    if (body.action === "save") {
      const payload = {
        updatedAt: Number(body.updatedAt || Date.now()),
        state: body.state || {}
      };
      await store.setJSON(blobKey, payload);
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true, updatedAt: payload.updatedAt }) };
    }

    return { statusCode: 400, headers, body: JSON.stringify({ ok: false, error: "不支援的操作" }) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ ok: false, error: err.message || "儲存空間異常" }) };
  }
};