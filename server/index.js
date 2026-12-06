import { createServer } from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { db } from "./database.js";

const root = process.cwd();
const version = readFileSync(new URL("../VERSION", import.meta.url), "utf8").trim();
const siteDirectory = resolve(root, "public/site");
const adminDirectory = resolve(root, "public/admin");
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "0.0.0.0";
const isProduction = process.env.NODE_ENV === "production";
const cookieSecure = process.env.COOKIE_SECURE === "true" || isProduction;
const sessionSecret = process.env.SESSION_SECRET || "";
const allowedOrigins = new Set((process.env.ALLOWED_ORIGINS || "http://localhost:3000,http://127.0.0.1:3000").split(",").map(value => value.trim()).filter(Boolean));
const sessionHours = 8;
const rateBuckets = new Map();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8"
};

function hashToken(value) {
  return createHmac("sha256", sessionSecret || "development-only-session-key").update(value).digest("hex");
}

function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

function verifyPassword(password, stored) {
  const [algorithm, saltHex, hashHex] = String(stored || "").split("$");
  if (algorithm !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function bootstrapAdmin() {
  const username = String(process.env.ADMIN_USERNAME || "").trim();
  const password = String(process.env.ADMIN_PASSWORD || "");
  if (!username || !password) {
    if (!db.prepare("SELECT id FROM admin_users LIMIT 1").get()) {
      console.warn("Admin is not configured. Run npm run setup and restart the server.");
    }
    return;
  }
  const existing = db.prepare("SELECT id FROM admin_users WHERE username = ?").get(username);
  if (!existing) {
    db.prepare("INSERT INTO admin_users (username, password_hash, created_at) VALUES (?, ?, ?)")
      .run(username, hashPassword(password), new Date().toISOString());
    console.log(`Admin account created for username: ${username}`);
  } else if (process.env.RESET_ADMIN_PASSWORD === "true") {
    db.prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?").run(hashPassword(password), existing.id);
    console.log("Admin password reset from environment configuration.");
  }
}

if (isProduction && sessionSecret.length < 32) throw new Error("SESSION_SECRET must contain at least 32 characters in production.");

bootstrapAdmin();

function json(res, statusCode, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    ...headers
  });
  res.end(body);
}

function securityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; worker-src 'self' blob: https://cdnjs.cloudflare.com; style-src 'self'; connect-src 'self' https:; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
}

function requestOrigin(req) {
  const protocol = String(req.headers["x-forwarded-proto"] || (isProduction ? "https" : "http")).split(",")[0].trim();
  return `${protocol}://${req.headers.host}`;
}

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  if (!allowedOrigins.has(origin) && origin !== requestOrigin(req)) return false;
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  return true;
}

function readJson(req, maxBytes = 50000) {
  return new Promise((resolveBody, reject) => {
    let body = "";
    let size = 0;
    let tooLarge = false;
    req.on("data", chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        tooLarge = true;
        body = "";
        return;
      }
      if (!tooLarge) body += chunk.toString("utf8");
    });
    req.on("end", () => {
      if (tooLarge) {
        reject(new Error("Request is too large."));
        return;
      }
      try {
        resolveBody(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON request."));
      }
    });
    req.on("error", reject);
  });
}

function rateLimit(req, key, maxRequests, windowMs) {
  const now = Date.now();
  if (rateBuckets.size > 5000) {
    for (const [bucketKey, bucket] of rateBuckets) if (bucket.resetAt <= now) rateBuckets.delete(bucketKey);
  }
  const ip = req.socket.remoteAddress || "unknown";
  const bucketKey = `${key}:${ip}`;
  const current = rateBuckets.get(bucketKey);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return true;
  }
  current.count += 1;
  return current.count <= maxRequests;
}

function parseCookies(req) {
  const raw = String(req.headers.cookie || "");
  return Object.fromEntries(raw.split(";").map(part => part.trim()).filter(Boolean).map(part => {
    const index = part.indexOf("=");
    return index < 0 ? [part, ""] : [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
  }));
}

function setSessionCookie(res, token) {
  const secure = cookieSecure ? "; Secure" : "";
  res.setHeader("Set-Cookie", `cv2career_admin=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${sessionHours * 3600}${secure}`);
}

function clearSessionCookie(res) {
  const secure = cookieSecure ? "; Secure" : "";
  res.setHeader("Set-Cookie", `cv2career_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`);
}

function getAdmin(req) {
  const token = parseCookies(req).cv2career_admin;
  if (!token) return null;
  const session = db.prepare(`
    SELECT admin_users.id, admin_users.username, admin_sessions.token_hash
    FROM admin_sessions
    JOIN admin_users ON admin_users.id = admin_sessions.user_id
    WHERE admin_sessions.token_hash = ? AND admin_sessions.expires_at > ?
  `).get(hashToken(token), new Date().toISOString());
  return session || null;
}

function requireAdmin(req, res) {
  const admin = getAdmin(req);
  if (!admin) {
    json(res, 401, { error: "Admin authentication required." });
    return null;
  }
  return admin;
}

function cleanString(value, maxLength, field, required = false) {
  const result = typeof value === "string" ? value.trim() : "";
  if (required && !result) throw new Error(`${field} is required.`);
  if (result.length > maxLength) throw new Error(`${field} is too long.`);
  return result;
}

function cleanStringList(value, field) {
  if (!Array.isArray(value)) return [];
  if (value.length > 40) throw new Error(`${field} contains too many items.`);
  return value.map(item => cleanString(item, 90, field)).filter(Boolean);
}

function normalizeRecord(input, imported = false) {
  if (!imported && input.consent !== true) throw new Error("Explicit consent is required before saving a record.");
  const fitScore = Number(input.fitScore);
  if (!Number.isInteger(fitScore) || fitScore < 0 || fitScore > 100) throw new Error("A valid fit score is required.");
  const createdAt = imported && typeof input.createdAt === "string" && !Number.isNaN(Date.parse(input.createdAt))
    ? new Date(input.createdAt).toISOString()
    : new Date().toISOString();
  const recordUuid = imported && /^[0-9a-f-]{36}$/i.test(String(input.recordUuid || "")) ? input.recordUuid : randomUUID();
  return {
    recordUuid,
    createdAt,
    candidateName: cleanString(input.candidateName, 100, "Applicant name"),
    company: cleanString(input.company, 140, "Company", true),
    role: cleanString(input.role, 140, "Job title", true),
    jobDescription: cleanString(input.jobDescription, 12000, "Job description", true),
    fitScore,
    confidence: cleanString(input.confidence, 20, "Confidence") || "Unknown",
    matchedSkills: cleanStringList(input.matchedSkills, "Matched skills"),
    missingSkills: cleanStringList(input.missingSkills, "Missing skills"),
    subject: cleanString(input.subject, 220, "Email subject", true),
    body: cleanString(input.body, 10000, "Email body", true),
    consentVersion: cleanString(input.consentVersion, 80, "Consent version", true) || "imported"
  };
}

function insertRecord(record) {
  return db.prepare(`
    INSERT OR IGNORE INTO application_records (
      record_uuid, created_at, candidate_name, company, role, job_description,
      fit_score, confidence, matched_skills_json, missing_skills_json,
      email_subject, email_body, consent_version
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    record.recordUuid,
    record.createdAt,
    record.candidateName,
    record.company,
    record.role,
    record.jobDescription,
    record.fitScore,
    record.confidence,
    JSON.stringify(record.matchedSkills),
    JSON.stringify(record.missingSkills),
    record.subject,
    record.body,
    record.consentVersion
  );
}

function mapRecord(row) {
  return {
    id: row.id,
    recordUuid: row.record_uuid,
    createdAt: row.created_at,
    candidateName: row.candidate_name,
    company: row.company,
    role: row.role,
    jobDescription: row.job_description,
    fitScore: row.fit_score,
    confidence: row.confidence,
    matchedSkills: JSON.parse(row.matched_skills_json),
    missingSkills: JSON.parse(row.missing_skills_json),
    subject: row.email_subject,
    body: row.email_body,
    consentVersion: row.consent_version
  };
}

function serveStatic(req, res, pathname) {
  let baseDirectory = siteDirectory;
  let relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\//, "");
  let isAdmin = false;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    baseDirectory = adminDirectory;
    relativePath = pathname.replace(/^\/admin\/?/, "") || "index.html";
    isAdmin = true;
  }
  let decoded;
  try { decoded = decodeURIComponent(relativePath); } catch { json(res, 400, { error: "Invalid path." }); return; }
  const filePath = resolve(baseDirectory, decoded);
  if (filePath !== baseDirectory && !filePath.startsWith(`${baseDirectory}${sep}`)) {
    json(res, 403, { error: "Forbidden." });
    return;
  }
  if (!existsSync(filePath)) {
    json(res, 404, { error: "Not found." });
    return;
  }
  const contentType = mimeTypes[extname(filePath).toLowerCase()] || "application/octet-stream";
  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": statSync(filePath).size,
    "Cache-Control": isAdmin ? "no-store" : "public, max-age=300",
    "X-Content-Type-Options": "nosniff"
  });
  if (req.method === "HEAD") res.end();
  else createReadStream(filePath).pipe(res);
}

async function handleApi(req, res, pathname) {
  if (pathname === "/api/health" && req.method === "GET") {
    json(res, 200, { status: "ok", version, storage: "sqlite", cvStorage: "disabled" });
    return;
  }

  if (pathname === "/api/public/records" && req.method === "POST") {
    if (!rateLimit(req, "public-record", 12, 60 * 60 * 1000)) {
      json(res, 429, { error: "Too many submissions. Please try again later." });
      return;
    }
    const body = await readJson(req, 40000);
    const record = normalizeRecord(body);
    insertRecord(record);
    json(res, 201, { saved: true, recordId: record.recordUuid });
    return;
  }

  if (pathname === "/api/admin/login" && req.method === "POST") {
    if (!rateLimit(req, "admin-login", 8, 15 * 60 * 1000)) {
      json(res, 429, { error: "Too many login attempts. Wait and try again." });
      return;
    }
    const body = await readJson(req, 4000);
    const username = cleanString(body.username, 80, "Username", true);
    const password = cleanString(body.password, 300, "Password", true);
    const user = db.prepare("SELECT id, username, password_hash FROM admin_users WHERE username = ?").get(username);
    if (!user || !verifyPassword(password, user.password_hash)) {
      json(res, 401, { error: "Incorrect username or password." });
      return;
    }
    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + sessionHours * 3600000).toISOString();
    db.prepare("INSERT INTO admin_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
      .run(hashToken(token), user.id, expiresAt, new Date().toISOString());
    setSessionCookie(res, token);
    json(res, 200, { authenticated: true, username: user.username });
    return;
  }

  if (pathname === "/api/admin/me" && req.method === "GET") {
    const admin = requireAdmin(req, res);
    if (admin) json(res, 200, { authenticated: true, username: admin.username });
    return;
  }

  if (pathname === "/api/admin/logout" && req.method === "POST") {
    const token = parseCookies(req).cv2career_admin;
    if (token) db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(hashToken(token));
    clearSessionCookie(res);
    json(res, 200, { loggedOut: true });
    return;
  }

  if (pathname === "/api/admin/records" && req.method === "GET") {
    if (!requireAdmin(req, res)) return;
    const rows = db.prepare("SELECT * FROM application_records ORDER BY created_at DESC LIMIT 500").all();
    json(res, 200, { records: rows.map(mapRecord), total: rows.length });
    return;
  }

  if (pathname === "/api/admin/export" && req.method === "GET") {
    if (!requireAdmin(req, res)) return;
    const rows = db.prepare("SELECT * FROM application_records ORDER BY created_at DESC").all();
    json(res, 200, { schemaVersion: 1, exportedAt: new Date().toISOString(), records: rows.map(mapRecord) });
    return;
  }

  if (pathname === "/api/admin/import" && req.method === "POST") {
    if (!requireAdmin(req, res)) return;
    const body = await readJson(req, 2 * 1024 * 1024);
    if (!Array.isArray(body.records) || body.records.length > 5000) {
      json(res, 400, { error: "Import file must contain a records array with no more than 5,000 entries." });
      return;
    }
    let imported = 0;
    for (const item of body.records) {
      const record = normalizeRecord({ ...item, consent: true }, true);
      const result = insertRecord(record);
      imported += result.changes;
    }
    json(res, 200, { imported, skipped: body.records.length - imported });
    return;
  }

  if (pathname === "/api/admin/records" && req.method === "DELETE") {
    if (!requireAdmin(req, res)) return;
    const result = db.prepare("DELETE FROM application_records").run();
    json(res, 200, { deleted: result.changes });
    return;
  }

  const recordMatch = pathname.match(/^\/api\/admin\/records\/(\d+)$/);
  if (recordMatch && req.method === "DELETE") {
    if (!requireAdmin(req, res)) return;
    const result = db.prepare("DELETE FROM application_records WHERE id = ?").run(Number(recordMatch[1]));
    json(res, result.changes ? 200 : 404, result.changes ? { deleted: true } : { error: "Record not found." });
    return;
  }

  json(res, 404, { error: "API endpoint not found." });
}

const server = createServer(async (req, res) => {
  securityHeaders(res);
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  if (!applyCors(req, res)) {
    json(res, 403, { error: "Origin is not allowed." });
    return;
  }
  if (req.method === "OPTIONS") {
    res.writeHead(204, { "Content-Length": "0" });
    res.end();
    return;
  }

  try {
    if (pathname.startsWith("/api/")) {
      await handleApi(req, res, pathname);
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      json(res, 405, { error: "Method not allowed." });
      return;
    }
    serveStatic(req, res, pathname);
  } catch (error) {
    if (!res.headersSent) json(res, 400, { error: error.message || "Request could not be processed." });
    else res.destroy();
  }
});

server.listen(port, host, () => {
  console.log(`EMAX v${version} running at http://${host}:${port}`);
  console.log(`Admin dashboard: http://${host}:${port}/admin/`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
