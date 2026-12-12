const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };
const MAX_JSON_BYTES = 2 * 1024 * 1024;
const MAX_MEDIA_BYTES = 30 * 1024 * 1024;

function cors(env) {
  const configuredOrigin = env.CORS_ORIGIN || "*";
  return {
    "Access-Control-Allow-Origin": configuredOrigin,
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Media-Kind, X-File-Name",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    "Access-Control-Max-Age": "86400",
  };
}

function json(data, status = 200, env = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors(env), ...JSON_HEADERS },
  });
}

function fail(message, status = 400, env = {}) {
  return json({ message }, status, env);
}

function nowIso() {
  return new Date().toISOString();
}

function normalizePhone(input) {
  const value = String(input || "").replace(/[\s()-]/g, "");
  if (/^1[3-9]\d{9}$/.test(value)) return `+86${value}`;
  if (/^\+\d{8,15}$/.test(value)) return value;
  throw new Error("请输入有效的手机号");
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function randomInviteCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

async function readJson(request) {
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_JSON_BYTES) throw new Error("请求内容过大");
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("请求内容不是有效 JSON");
  }
}

function percentEncode(value) {
  return encodeURIComponent(String(value))
    .replace(/[!'()*]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, "+");
}

function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function aliyunRequest(action, params, env) {
  const accessKeyId = env.ALIYUN_ACCESS_KEY_ID;
  const accessKeySecret = env.ALIYUN_ACCESS_KEY_SECRET;
  if (!accessKeyId || !accessKeySecret) throw new Error("阿里云短信服务尚未配置");
  const allParams = {
    AccessKeyId: accessKeyId,
    Action: action,
    Format: "JSON",
    SignatureMethod: "HMAC-SHA1",
    SignatureNonce: crypto.randomUUID(),
    SignatureVersion: "1.0",
    Timestamp: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    Version: "2017-05-25",
    ...params,
  };
  const canonical = Object.keys(allParams)
    .sort()
    .map((key) => `${percentEncode(key)}=${percentEncode(allParams[key])}`)
    .join("&");
  const stringToSign = `POST&${percentEncode("/")}&${percentEncode(canonical)}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`${accessKeySecret}&`),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const signature = bytesToBase64(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(stringToSign)),
  );
  const body = `${canonical}&Signature=${percentEncode(signature)}`;
  const response = await fetch("https://dypnsapi.aliyuncs.com/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.Code !== "OK") {
    throw new Error(payload.Message || "阿里云短信请求失败");
  }
  return payload;
}

async function sendSmsCode(phone, env) {
  await aliyunRequest(
    "SendSmsVerifyCode",
    {
      CountryCode: "86",
      PhoneNumber: phone.replace(/^\+86/, ""),
      SignName: env.ALIYUN_SMS_SIGN_NAME,
      TemplateCode: env.ALIYUN_SMS_TEMPLATE_CODE,
      TemplateParam: env.ALIYUN_SMS_TEMPLATE_PARAM || '{"code":"##code##"}',
      CodeLength: "6",
      ValidTime: "300",
      Interval: "60",
      CodeType: "1",
      ...(env.ALIYUN_SMS_SCHEME_NAME ? { SchemeName: env.ALIYUN_SMS_SCHEME_NAME } : {}),
    },
    env,
  );
}

async function checkSmsCode(phone, code, env) {
  const result = await aliyunRequest(
    "CheckSmsVerifyCode",
    {
      CountryCode: "86",
      PhoneNumber: phone.replace(/^\+86/, ""),
      VerifyCode: code,
      ...(env.ALIYUN_SMS_SCHEME_NAME ? { SchemeName: env.ALIYUN_SMS_SCHEME_NAME } : {}),
    },
    env,
  );
  if (result.Model?.VerifyResult !== "PASS") throw new Error("验证码错误或已过期");
}

async function getUserByPhone(env, phone) {
  return env.DB.prepare("SELECT * FROM users WHERE phone = ?").bind(phone).first();
}

async function getMemberSpace(env, userId) {
  return env.DB.prepare(
    `SELECT s.*, m.role
     FROM spaces s JOIN members m ON m.space_id = s.id
     WHERE m.user_id = ? LIMIT 1`,
  ).bind(userId).first();
}

function parseSpace(row) {
  if (!row) return null;
  let state = {};
  try {
    state = JSON.parse(row.state_json || "{}");
  } catch {}
  return {
    id: row.id,
    inviteCode: row.invite_code,
    role: row.role,
    state,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function createOrGetUser(env, phone) {
  const existing = await getUserByPhone(env, phone);
  if (existing) return existing;
  const id = crypto.randomUUID();
  const time = nowIso();
  await env.DB.prepare(
    "INSERT INTO users (id, phone, created_at, updated_at) VALUES (?, ?, ?, ?)",
  ).bind(id, phone, time, time).run();
  return { id, phone, created_at: time, updated_at: time };
}

async function authenticatedUser(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return null;
  const user = await env.DB.prepare(
    `SELECT users.*, sessions.expires_at
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE sessions.token = ?`,
  ).bind(token).first();
  if (!user || new Date(user.expires_at).getTime() <= Date.now()) return null;
  return user;
}

async function requireMembership(env, user) {
  const space = await getMemberSpace(env, user.id);
  if (!space) throw new Error("尚未创建或加入共同空间");
  return space;
}

async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors(env) });
  }
  if (request.method === "GET" && path === "/health") {
    return json({ ok: true, service: "yang-cheng-diary-cloudflare" }, 200, env);
  }
  if (request.method === "POST" && path === "/auth/send-code") {
    const body = await readJson(request);
    const phone = normalizePhone(body.phone);
    await sendSmsCode(phone, env);
    return json({ ok: true, message: "验证码已发送" }, 200, env);
  }
  if (request.method === "POST" && path === "/auth/verify-code") {
    const body = await readJson(request);
    const phone = normalizePhone(body.phone);
    const code = String(body.code || "").trim();
    if (!/^\d{6}$/.test(code)) return fail("请输入 6 位验证码", 400, env);
    await checkSmsCode(phone, code, env);
    const user = await createOrGetUser(env, phone);
    const token = randomToken();
    const createdAt = nowIso();
    const expiresAt = new Date(Date.now() + 30 * 86400000).toISOString();
    await env.DB.prepare(
      "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    ).bind(token, user.id, expiresAt, createdAt).run();
    const space = await getMemberSpace(env, user.id);
    return json({
      token,
      expiresAt,
      user: { id: user.id, phone: user.phone, spaceId: space?.id || "" },
      space: parseSpace(space),
    }, 200, env);
  }

  const user = await authenticatedUser(request, env);
  if (!user) return fail("请先完成手机号验证", 401, env);

  if (request.method === "POST" && path === "/spaces") {
    const existing = await getMemberSpace(env, user.id);
    if (existing) return json({ space: parseSpace(existing) }, 200, env);
    const body = await readJson(request);
    let inviteCode = randomInviteCode();
    while (await env.DB.prepare("SELECT 1 FROM spaces WHERE invite_code = ?").bind(inviteCode).first()) {
      inviteCode = randomInviteCode();
    }
    const id = crypto.randomUUID();
    const time = nowIso();
    const state = { profile: body.profile || {}, onboarded: true };
    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO spaces (id, invite_code, state_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
      ).bind(id, inviteCode, JSON.stringify(state), time, time),
      env.DB.prepare(
        "INSERT INTO members (space_id, user_id, role, joined_at) VALUES (?, ?, 'owner', ?)",
      ).bind(id, user.id, time),
    ]);
    return json({
      space: { id, inviteCode, role: "owner", state, createdAt: time, updatedAt: time },
    }, 201, env);
  }

  if (request.method === "POST" && path === "/spaces/join") {
    const existing = await getMemberSpace(env, user.id);
    if (existing) return json({ space: parseSpace(existing) }, 200, env);
    const body = await readJson(request);
    const inviteCode = String(body.inviteCode || "").trim().toUpperCase();
    const space = await env.DB.prepare("SELECT * FROM spaces WHERE invite_code = ?").bind(inviteCode).first();
    if (!space) return fail("邀请码不存在或已失效", 404, env);
    const count = await env.DB.prepare(
      "SELECT COUNT(*) AS count FROM members WHERE space_id = ?",
    ).bind(space.id).first();
    if (Number(count.count) >= 2) return fail("这个共同空间已经绑定了两位成员", 409, env);
    await env.DB.prepare(
      "INSERT INTO members (space_id, user_id, role, joined_at) VALUES (?, ?, 'partner', ?)",
    ).bind(space.id, user.id, nowIso()).run();
    return json({ space: parseSpace({ ...space, role: "partner" }) }, 200, env);
  }

  if (request.method === "GET" && path === "/spaces/current") {
    const space = await requireMembership(env, user);
    return json({ space: parseSpace(space) }, 200, env);
  }

  if (request.method === "PATCH" && path === "/spaces/current") {
    const space = await requireMembership(env, user);
    const body = await readJson(request);
    if (!body.state || typeof body.state !== "object") return fail("缺少空间数据", 400, env);
    const updatedAt = nowIso();
    await env.DB.prepare("UPDATE spaces SET state_json = ?, updated_at = ? WHERE id = ?")
      .bind(JSON.stringify(body.state), updatedAt, space.id).run();
    return json({ ok: true, updatedAt }, 200, env);
  }

  if (request.method === "POST" && path === "/spaces/leave") {
    const space = await requireMembership(env, user);
    await env.DB.prepare("DELETE FROM members WHERE space_id = ? AND user_id = ?")
      .bind(space.id, user.id).run();
    const remaining = await env.DB.prepare(
      "SELECT COUNT(*) AS count FROM members WHERE space_id = ?",
    ).bind(space.id).first();
    if (Number(remaining.count) === 0) {
      await env.DB.prepare("DELETE FROM spaces WHERE id = ?").bind(space.id).run();
    }
    return json({ ok: true }, 200, env);
  }

  if (request.method === "POST" && path === "/media") {
    const space = await requireMembership(env, user);
    const mimeType = request.headers.get("Content-Type") || "application/octet-stream";
    if (!mimeType.startsWith("image/") && !mimeType.startsWith("video/")) {
      return fail("仅支持图片或视频", 415, env);
    }
    const data = await request.arrayBuffer();
    if (!data.byteLength || data.byteLength > MAX_MEDIA_BYTES) {
      return fail("媒体文件为空或超过 30MB", 413, env);
    }
    const id = crypto.randomUUID();
    await env.MEDIA.put(id, data, { metadata: { mimeType } });
    await env.DB.prepare(
      "INSERT INTO media (id, space_id, user_id, mime_type, created_at) VALUES (?, ?, ?, ?, ?)",
    ).bind(id, space.id, user.id, mimeType, nowIso()).run();
    return json({ id, url: `${url.origin}/media/${id}` }, 201, env);
  }

  if (request.method === "GET" && path.startsWith("/media/")) {
    const id = path.slice("/media/".length);
    const row = await env.DB.prepare("SELECT * FROM media WHERE id = ?").bind(id).first();
    if (!row) return fail("媒体不存在", 404, env);
    const data = await env.MEDIA.get(id, "arrayBuffer");
    if (!data) return fail("媒体不存在", 404, env);
    return new Response(data, {
      headers: {
        ...cors(env),
        "Content-Type": row.mime_type,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  return fail("接口不存在", 404, env);
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      return fail(error.message || "服务器内部错误", 500, env);
    }
  },
};
