import { mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

const configuredPath = process.env.DATABASE_PATH || "./data/cv2career.sqlite";
const databasePath = resolve(process.cwd(), configuredPath);
const backupDirectory = resolve(process.cwd(), "backups");
mkdirSync(backupDirectory, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupPath = resolve(backupDirectory, `cv2career-${stamp}.sqlite`);
const db = new DatabaseSync(databasePath);
const escapedPath = backupPath.replace(/'/g, "''");
db.exec(`VACUUM INTO '${escapedPath}'`);
db.close();
console.log(`Database backup created: ${backupPath}`);
