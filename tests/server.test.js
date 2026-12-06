import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";

async function waitForServer(baseUrl, child) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) throw new Error("Test server exited before becoming ready.");
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch { /* Server is still starting. */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error("Test server did not become ready.");
}

test("API requires consent and stores records behind admin authentication", async () => {
  const directory = await mkdtemp(join(tmpdir(), "cv2career-test-"));
  const port = 32000 + Math.floor(Math.random() * 10000);
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ["server/index.js"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "test",
      HOST: "127.0.0.1",
      PORT: String(port),
      DATABASE_PATH: join(directory, "test.sqlite"),
      ADMIN_USERNAME: "test-admin",
      ADMIN_PASSWORD: "test-password-for-tests",
      SESSION_SECRET: "test-session-secret-with-enough-entropy",
      ALLOWED_ORIGINS: baseUrl,
      DATA_RETENTION_DAYS: "0"
    },
    stdio: "ignore"
  });

  try {
    await waitForServer(baseUrl, child);
    const baseRecord = {
      candidateName: "Example Applicant",
      company: "Example Ltd",
      role: "Content Executive",
      jobDescription: "Manage social media pages and prepare monthly content calendars.",
      fitScore: 82,
      confidence: "Medium",
      matchedSkills: ["Content planning", "Canva"],
      missingSkills: ["Paid advertising"],
      subject: "Application for Content Executive",
      body: "Dear Hiring Team,\nI am applying for the role.",
      consentVersion: "test-consent-v1"
    };

    const blockedOrigin = await fetch(`${baseUrl}/api/health`, { headers: { Origin: "https://not-allowed.example" } });
    assert.equal(blockedOrigin.status, 403);

    const denied = await fetch(`${baseUrl}/api/public/records`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...baseRecord, consent: false })
    });
    assert.equal(denied.status, 400);

    const saved = await fetch(`${baseUrl}/api/public/records`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...baseRecord, consent: true })
    });
    assert.equal(saved.status, 201);
    const savedResult = await saved.json();
    assert.ok(savedResult.recordId);

    const unauthorized = await fetch(`${baseUrl}/api/admin/records`);
    assert.equal(unauthorized.status, 401);

    const login = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "test-admin", password: "test-password-for-tests" })
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get("set-cookie").split(";")[0];

    const list = await fetch(`${baseUrl}/api/admin/records`, { headers: { Cookie: cookie } });
    assert.equal(list.status, 200);
    const result = await list.json();
    assert.equal(result.total, 1);
    assert.equal(result.records[0].company, "Example Ltd");
    assert.equal("cvText" in result.records[0], false);
    assert.equal("cvFile" in result.records[0], false);

    const exported = await fetch(`${baseUrl}/api/admin/export`, { headers: { Cookie: cookie } });
    assert.equal(exported.status, 200);
    const backup = await exported.json();
    assert.equal(backup.records.length, 1);

    const deleted = await fetch(`${baseUrl}/api/admin/records`, { method: "DELETE", headers: { Cookie: cookie } });
    assert.equal((await deleted.json()).deleted, 1);
    const imported = await fetch(`${baseUrl}/api/admin/import`, {
      method: "POST",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify(backup)
    });
    assert.equal((await imported.json()).imported, 1);
    const duplicateImport = await fetch(`${baseUrl}/api/admin/import`, {
      method: "POST",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify(backup)
    });
    assert.equal((await duplicateImport.json()).skipped, 1);
  } finally {
    child.kill("SIGTERM");
    await Promise.race([once(child, "exit"), new Promise(resolve => setTimeout(resolve, 2000))]);
    await rm(directory, { recursive: true, force: true });
  }
});
