import { createServer } from "node:http";
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdirSync, existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const serverRoot = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8787);
const publicBaseUrl = (process.env.PUBLIC_BASE_URL || `http://127.0.0.1:${port}`).replace(/\/$/, "");
const corsOrigin = process.env.CORS_ORIGIN || "*";
const databasePath = path.resolve(serverRoot, process.env.DATABASE_PATH || "./data/app.db");
const uploadDir = path.resolve(serverRoot, process.env.UPLOAD_DIR || "./data/uploads");
const maxJsonBytes = 2 * 1024 * 1024;
const maxMediaBytes = 30 * 1024 * 1024;
const sessionDays = 30;

mkdirSync(path.dirname(databasePath), { recursive: true });
mkdirSync(uploadDir, { recursive: true });

const db = new DatabaseSync(databasePath);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    phone TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS spaces (
    id TEXT PRIMARY KEY,
    invite_code TEXT NOT NULL UNIQUE,
    state_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS members (
    space_id TEXT NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    joined_at TEXT NOT NULL,
    PRIMARY KEY (space_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS media (
    id TEXT PRIMARY KEY,
    space_id TEXT NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mime_type TEXT NOT NULL,
    file_path TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sms_codes (
    phone TEXT PRIMARY KEY,
    code_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
`);

const sendCodeLimits = new Map();

function nowIso() {
  return new Date().toISOString();
}

function setCommonHeaders(response) {
  response.setHeader("Access-Control-Allow-Origin", corsOrigin);
  response.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Media-Kind, X-File-Name");
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "no-referrer");
}

function sendJson(response, status, payload) {
  setCommonHeaders(response);
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.end(JSON.stringify(payload));
}

function apiError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function readBody(request, limit) {
  const chunks = [];
  let total = 0;
  for await (const chunk of request) {
    total += chunk.length;
    if (total > limit) throw apiError(413, "上传内容超过大小限制");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readJson(request) {
  const body = await readBody(request, maxJsonBytes);
  if (!body.length) return {};
  try {
    return JSON.parse(body.toString("utf8"));
  } catch {
    throw apiError(400, "请求内容不是有效 JSON");
  }
}

function normalizePhone(input) {
  const value = String(input || "").replace(/[\s()-]/g, "");
  if (/^1[3-9]\d{9}$/.test(value)) return `+86${value}`;
  if (/^\+\d{8,15}$/.test(value)) return value;
  throw apiError(400, "请输入有效的手机号");
}

function baseUrl(request) {
  if (publicBaseUrl) return publicBaseUrl;
  const protocol = request.headers["x-forwarded-proto"] || "http";
  return `${protocol}://${request.headers.host}`;
}

function userByPhone(phone) {
  return db.prepare("SELECT * FROM users WHERE phone = ?").get(phone);
}

function createUser(phone) {
  const timestamp = nowIso();
  const existing = userByPhone(phone);
  if (existing) {
    db.prepare("UPDATE users SET updated_at = ? WHERE id = ?").run(timestamp, existing.id);
    return existing;
  }
  const user = { id: randomUUID(), phone, created_at: timestamp, updated_at: timestamp };
  db.prepare(
    "INSERT INTO users (id, phone, created_at, updated_at) VALUES (?, ?, ?, ?)",
  ).run(user.id, user.phone, user.created_at, user.updated_at);
  return user;
}

function memberSpace(userId) {
  return db
    .prepare(
      `SELECT s.*, m.role
       FROM spaces s
       JOIN members m ON m.space_id = s.id
       WHERE m.user_id = ?
       ORDER BY m.joined_at ASC
       LIMIT 1`,
    )
    .get(userId);
}

function spacePayload(row) {
  if (!row) return null;
  let state = {};
  try {
    state = JSON.parse(row.state_json || "{}");
  } catch {
    state = {};
  }
  return {
    id: row.id,
    inviteCode: row.invite_code,
    role: row.role,
    state,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function sessionToken() {
  return randomBytes(32).toString("base64url");
}

function createSession(userId) {
  const token = sessionToken();
  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + sessionDays * 86400000).toISOString();
  db.prepare(
    "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
  ).run(token, userId, expiresAt, createdAt);
  return { token, expiresAt };
}

function authenticatedUser(request) {
  const header = String(request.headers.authorization || "");
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw apiError(401, "请先完成手机号验证");
  const row = db
    .prepare(
      `SELECT users.*, sessions.expires_at
       FROM sessions
       JOIN users ON users.id = sessions.user_id
       WHERE sessions.token = ?`,
    )
    .get(token);
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) {
    throw apiError(401, "登录状态已失效，请重新验证手机号");
  }
  return row;
}

function requireTwilio() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const service = process.env.TWILIO_VERIFY_SERVICE_SID;
  if (!sid || !token || !service) {
    throw apiError(503, "短信服务尚未配置");
  }
  return { sid, token, service };
}

function smsProvider() {
  return String(process.env.SMS_PROVIDER || "twilio").toLowerCase();
}

function codeHash(phone, code) {
  return createHmac("sha256", process.env.SMS_CODE_SECRET || "local-code-secret")
    .update(`${phone}:${code}`)
    .digest("hex");
}

function storeAliyunCode(phone, code) {
  const expiresAt = new Date(Date.now() + 5 * 60000).toISOString();
  db.prepare(
    `INSERT INTO sms_codes (phone, code_hash, expires_at, attempts, created_at)
     VALUES (?, ?, ?, 0, ?)
     ON CONFLICT(phone) DO UPDATE SET
       code_hash = excluded.code_hash,
       expires_at = excluded.expires_at,
       attempts = 0,
       created_at = excluded.created_at`,
  ).run(phone, codeHash(phone, code), expiresAt, nowIso());
}

function verifyAliyunCode(phone, code) {
  const row = db.prepare("SELECT * FROM sms_codes WHERE phone = ?").get(phone);
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) {
    throw apiError(401, "验证码错误或已过期");
  }
  if (Number(row.attempts) >= 5) {
    db.prepare("DELETE FROM sms_codes WHERE phone = ?").run(phone);
    throw apiError(429, "验证码尝试次数过多，请重新获取");
  }
  const expected = Buffer.from(row.code_hash, "hex");
  const actual = Buffer.from(codeHash(phone, code), "hex");
  const matches = expected.length === actual.length && timingSafeEqual(expected, actual);
  if (!matches) {
    db.prepare("UPDATE sms_codes SET attempts = attempts + 1 WHERE phone = ?").run(phone);
    throw apiError(401, "验证码错误或已过期");
  }
  db.prepare("DELETE FROM sms_codes WHERE phone = ?").run(phone);
}

function percentEncode(value) {
  return encodeURIComponent(String(value))
    .replace(/[!'()*]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, "+");
}

async function sendAliyunSms(phone, code) {
  const accessKeyId = process.env.ALIYUN_ACCESS_KEY_ID;
  const accessKeySecret = process.env.ALIYUN_ACCESS_KEY_SECRET;
  const signName = process.env.ALIYUN_SMS_SIGN_NAME;
  const templateCode = process.env.ALIYUN_SMS_TEMPLATE_CODE;
  if (!accessKeyId || !accessKeySecret || !signName || !templateCode) {
    throw apiError(503, "阿里云短信服务尚未配置");
  }
  const params = {
    AccessKeyId: accessKeyId,
    Action: "SendSms",
    Format: "JSON",
    PhoneNumbers: phone.replace(/^\+86/, ""),
    RegionId: "cn-hangzhou",
    SignName: signName,
    SignatureMethod: "HMAC-SHA1",
    SignatureNonce: randomUUID(),
    SignatureVersion: "1.0",
    TemplateCode: templateCode,
    TemplateParam: JSON.stringify({ code }),
    Timestamp: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    Version: "2017-05-25",
  };
  const canonical = Object.keys(params)
    .sort()
    .map((key) => `${percentEncode(key)}=${percentEncode(params[key])}`)
    .join("&");
  const stringToSign = `POST&${percentEncode("/")}&${percentEncode(canonical)}`;
  const signature = createHmac("sha1", `${accessKeySecret}&`)
    .update(stringToSign)
    .digest("base64");
  const body = `${canonical}&Signature=${percentEncode(signature)}`;
  const response = await fetch("https://dysmsapi.aliyuncs.com/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.Code !== "OK") {
    throw apiError(response.status || 502, payload.Message || "阿里云短信发送失败");
  }
}

async function twilioRequest(pathname, body) {
  const config = requireTwilio();
  const auth = Buffer.from(`${config.sid}:${config.token}`).toString("base64");
  const response = await fetch(`https://verify.twilio.com/v2/Services/${config.service}${pathname}`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw apiError(response.status, payload.message || "短信服务请求失败");
  }
  return payload;
}

async function handleAuthSendCode(request, response) {
  const body = await readJson(request);
  const phone = normalizePhone(body.phone);
  const last = sendCodeLimits.get(phone) || 0;
  if (Date.now() - last < 60000) {
    throw apiError(429, "验证码发送过于频繁，请稍后再试");
  }
  if (smsProvider() === "aliyun") {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    storeAliyunCode(phone, code);
    await sendAliyunSms(phone, code);
  } else {
    await twilioRequest("/Verifications", { To: phone, Channel: "sms" });
  }
  sendCodeLimits.set(phone, Date.now());
  sendJson(response, 200, { ok: true, message: "验证码已发送" });
}

async function handleAuthVerify(request, response) {
  const body = await readJson(request);
  const phone = normalizePhone(body.phone);
  const code = String(body.code || "").trim();
  if (!/^\d{6}$/.test(code)) throw apiError(400, "请输入 6 位验证码");
  if (smsProvider() === "aliyun") {
    verifyAliyunCode(phone, code);
  } else {
    const result = await twilioRequest("/VerificationCheck", { To: phone, Code: code });
    if (result.status !== "approved") throw apiError(401, "验证码错误或已过期");
  }
  const user = createUser(phone);
  const session = createSession(user.id);
  const space = memberSpace(user.id);
  sendJson(response, 200, {
    token: session.token,
    expiresAt: session.expiresAt,
    user: {
      id: user.id,
      phone: user.phone,
      spaceId: space?.id || "",
    },
    space: spacePayload(space),
  });
}

function makeInviteCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  do {
    let code = "";
    for (const value of randomBytes(8)) code += alphabet[value % alphabet.length];
    if (!db.prepare("SELECT 1 FROM spaces WHERE invite_code = ?").get(code)) return code;
  } while (true);
}

async function handleCreateSpace(request, response, user) {
  const existing = memberSpace(user.id);
  if (existing) {
    sendJson(response, 200, { space: spacePayload(existing) });
    return;
  }
  const body = await readJson(request);
  const profile = body.profile && typeof body.profile === "object" ? body.profile : {};
  const timestamp = nowIso();
  const space = {
    id: randomUUID(),
    inviteCode: makeInviteCode(),
    state: { profile, onboarded: true },
  };
  db.prepare(
    "INSERT INTO spaces (id, invite_code, state_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
  ).run(space.id, space.inviteCode, JSON.stringify(space.state), timestamp, timestamp);
  db.prepare(
    "INSERT INTO members (space_id, user_id, role, joined_at) VALUES (?, ?, 'owner', ?)",
  ).run(space.id, user.id, timestamp);
  sendJson(response, 201, {
    space: {
      ...space,
      role: "owner",
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  });
}

async function handleJoinSpace(request, response, user) {
  const existing = memberSpace(user.id);
  if (existing) {
    sendJson(response, 200, { space: spacePayload(existing) });
    return;
  }
  const body = await readJson(request);
  const inviteCode = String(body.inviteCode || "").trim().toUpperCase();
  const space = db.prepare("SELECT * FROM spaces WHERE invite_code = ?").get(inviteCode);
  if (!space) throw apiError(404, "邀请码不存在或已失效");
  const count = db
    .prepare("SELECT COUNT(*) AS count FROM members WHERE space_id = ?")
    .get(space.id).count;
  if (Number(count) >= 2) throw apiError(409, "这个共同空间已经绑定了两位成员");
  db.prepare(
    "INSERT INTO members (space_id, user_id, role, joined_at) VALUES (?, ?, 'partner', ?)",
  ).run(space.id, user.id, nowIso());
  sendJson(response, 200, { space: spacePayload({ ...space, role: "partner" }) });
}

function requireSpaceMembership(userId) {
  const space = memberSpace(userId);
  if (!space) throw apiError(404, "尚未创建或加入共同空间");
  return space;
}

async function handleGetSpace(request, response, user) {
  const space = requireSpaceMembership(user.id);
  const members = db
    .prepare(
      `SELECT users.id, users.phone, members.role
       FROM members JOIN users ON users.id = members.user_id
       WHERE members.space_id = ?`,
    )
    .all(space.id);
  sendJson(response, 200, {
    space: spacePayload(space),
    members,
  });
}

async function handleUpdateSpace(request, response, user) {
  const space = requireSpaceMembership(user.id);
  const body = await readJson(request);
  if (!body.state || typeof body.state !== "object") throw apiError(400, "缺少空间数据");
  const timestamp = nowIso();
  db.prepare("UPDATE spaces SET state_json = ?, updated_at = ? WHERE id = ?").run(
    JSON.stringify(body.state),
    timestamp,
    space.id,
  );
  sendJson(response, 200, { ok: true, updatedAt: timestamp });
}

async function handleLeaveSpace(request, response, user) {
  const space = requireSpaceMembership(user.id);
  db.prepare("DELETE FROM members WHERE space_id = ? AND user_id = ?").run(space.id, user.id);
  const remaining = db
    .prepare("SELECT COUNT(*) AS count FROM members WHERE space_id = ?")
    .get(space.id).count;
  if (Number(remaining) === 0) {
    db.prepare("DELETE FROM spaces WHERE id = ?").run(space.id);
  }
  sendJson(response, 200, { ok: true });
}

function mediaExtension(mimeType) {
  const known = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/quicktime": ".mov",
  };
  return known[mimeType] || "";
}

async function handleUploadMedia(request, response, user) {
  const space = requireSpaceMembership(user.id);
  const mimeType = String(request.headers["content-type"] || "application/octet-stream");
  const kind = String(request.headers["x-media-kind"] || "image");
  if (!mimeType.startsWith("image/") && !mimeType.startsWith("video/")) {
    throw apiError(415, "仅支持图片或视频");
  }
  const body = await readBody(request, maxMediaBytes);
  if (!body.length) throw apiError(400, "媒体文件为空");
  const id = randomUUID();
  const filePath = path.join(uploadDir, `${id}${mediaExtension(mimeType)}`);
  await writeFile(filePath, body);
  db.prepare(
    "INSERT INTO media (id, space_id, user_id, mime_type, file_path, created_at) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(id, space.id, user.id, mimeType, filePath, nowIso());
  sendJson(response, 201, {
    id,
    kind,
    url: `${baseUrl(request)}/media/${id}`,
  });
}

async function handleGetMedia(request, response, id) {
  const media = db.prepare("SELECT * FROM media WHERE id = ?").get(id);
  if (!media || !existsSync(media.file_path)) throw apiError(404, "媒体不存在");
  const body = await readFile(media.file_path);
  setCommonHeaders(response);
  response.statusCode = 200;
  response.setHeader("Content-Type", media.mime_type);
  response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  response.end(body);
}

const server = createServer(async (request, response) => {
  try {
    setCommonHeaders(response);
    if (request.method === "OPTIONS") {
      response.statusCode = 204;
      response.end();
      return;
    }
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
    const pathname = url.pathname;

    if (request.method === "GET" && pathname === "/health") {
      sendJson(response, 200, { ok: true, service: "yang-cheng-diary-api" });
      return;
    }
    if (request.method === "POST" && pathname === "/auth/send-code") {
      await handleAuthSendCode(request, response);
      return;
    }
    if (request.method === "POST" && pathname === "/auth/verify-code") {
      await handleAuthVerify(request, response);
      return;
    }
    if (request.method === "POST" && pathname === "/spaces") {
      await handleCreateSpace(request, response, authenticatedUser(request));
      return;
    }
    if (request.method === "POST" && pathname === "/spaces/join") {
      await handleJoinSpace(request, response, authenticatedUser(request));
      return;
    }
    if (request.method === "POST" && pathname === "/spaces/leave") {
      await handleLeaveSpace(request, response, authenticatedUser(request));
      return;
    }
    if (request.method === "GET" && pathname === "/spaces/current") {
      await handleGetSpace(request, response, authenticatedUser(request));
      return;
    }
    if (request.method === "PATCH" && pathname === "/spaces/current") {
      await handleUpdateSpace(request, response, authenticatedUser(request));
      return;
    }
    if (request.method === "POST" && pathname === "/media") {
      await handleUploadMedia(request, response, authenticatedUser(request));
      return;
    }
    if (request.method === "GET" && pathname.startsWith("/media/")) {
      await handleGetMedia(request, response, pathname.slice("/media/".length));
      return;
    }
    throw apiError(404, "接口不存在");
  } catch (error) {
    sendJson(response, error.status || 500, {
      message: error.status ? error.message : "服务器内部错误",
    });
    if (!error.status) console.error(error);
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Yang Cheng Diary API listening on http://0.0.0.0:${port}`);
});
