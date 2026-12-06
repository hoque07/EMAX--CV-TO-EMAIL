import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const envPath = new URL("../.env", import.meta.url);
if (existsSync(envPath)) {
  console.log("A .env file already exists. It was not changed.");
  process.exit(0);
}

const password = randomBytes(24).toString("base64url");
const sessionSecret = randomBytes(48).toString("base64url");
const contents = [
  "NODE_ENV=development",
  "PORT=3000",
  "HOST=127.0.0.1",
  "DATABASE_PATH=./data/cv2career.sqlite",
  `SESSION_SECRET=${sessionSecret}`,
  "ADMIN_USERNAME=admin",
  `ADMIN_PASSWORD=${password}`,
  "ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000",
  "COOKIE_SECURE=false",
  "DATA_RETENTION_DAYS=365",
  ""
].join("\n");
writeFileSync(envPath, contents, { mode: 0o600 });
console.log("Created .env with a unique local admin password.");
console.log("Local admin username: admin");
console.log(`Local admin password: ${password}`);
console.log("Save this password securely. It will not be shown again.");
