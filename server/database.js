import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const configuredPath = process.env.DATABASE_PATH || "./data/cv2career.sqlite";
const databasePath = resolve(process.cwd(), configuredPath);
mkdirSync(dirname(databasePath), { recursive: true });

export const db = new DatabaseSync(databasePath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");
db.exec("PRAGMA busy_timeout = 5000;");

db.exec(`
  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS application_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    record_uuid TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    candidate_name TEXT NOT NULL DEFAULT '',
    company TEXT NOT NULL,
    role TEXT NOT NULL,
    job_description TEXT NOT NULL,
    fit_score INTEGER NOT NULL CHECK (fit_score BETWEEN 0 AND 100),
    confidence TEXT NOT NULL,
    matched_skills_json TEXT NOT NULL,
    missing_skills_json TEXT NOT NULL,
    email_subject TEXT NOT NULL,
    email_body TEXT NOT NULL,
    consent_version TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_records_created_at ON application_records(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_records_company ON application_records(company);
  PRAGMA user_version = 1;
`);

const retentionDays = Number(process.env.DATA_RETENTION_DAYS || 365);
if (Number.isFinite(retentionDays) && retentionDays > 0) {
  const cutoff = new Date(Date.now() - retentionDays * 86400000).toISOString();
  db.prepare("DELETE FROM application_records WHERE created_at < ?").run(cutoff);
}

db.prepare("DELETE FROM admin_sessions WHERE expires_at < ?").run(new Date().toISOString());

export function getDatabasePath() {
  return databasePath;
}
