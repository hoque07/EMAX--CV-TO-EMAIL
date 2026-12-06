import { initInterfaceMotion } from "../src/motion.js?v=1.3.0";

const $ = selector => document.querySelector(selector);
let records = [];
let selectedRecord = null;

initInterfaceMotion(".login-intro, .login-card, .dashboard-heading, .stat-card, .records-card, .detail-card");

function showMessage(element, message, type = "") {
  element.textContent = message;
  element.className = `message ${type}`.trim();
}

async function api(path, options = {}) {
  const response = await fetch(path, { credentials: "same-origin", ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "The request could not be completed.");
  return data;
}

function showDashboard(username) {
  $("#loginView").classList.add("hidden");
  $("#dashboardView").classList.remove("hidden");
  $("#logoutBtn").classList.remove("hidden");
  $("#adminUsername").textContent = username;
}

function showLogin() {
  $("#dashboardView").classList.add("hidden");
  $("#loginView").classList.remove("hidden");
  $("#logoutBtn").classList.add("hidden");
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown" : date.toLocaleString();
}

function escapeCsv(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function renderStats(items) {
  $("#totalRecords").textContent = items.length.toLocaleString();
  $("#averageFit").textContent = items.length ? `${Math.round(items.reduce((sum, item) => sum + item.fitScore, 0) / items.length)}%` : "—";
  $("#companyCount").textContent = new Set(items.map(item => item.company.toLowerCase())).size.toLocaleString();
}

function renderRecords() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const filtered = records.filter(item => [item.candidateName, item.company, item.role].join(" ").toLowerCase().includes(query));
  const body = $("#recordsBody");
  body.replaceChildren();
  $("#recordCount").textContent = `${filtered.length} record${filtered.length === 1 ? "" : "s"}`;
  $("#recordsCaption").textContent = `${records.length} stored record${records.length === 1 ? "" : "s"} · Latest first`;
  if (!filtered.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.className = "empty-cell";
    cell.textContent = query ? "No matching records." : "No records have been shared yet.";
    row.append(cell);
    body.append(row);
    return;
  }
  filtered.forEach(item => {
    const row = document.createElement("tr");
    const applicant = document.createElement("td");
    const applicantName = document.createElement("strong");
    applicantName.textContent = item.candidateName || "Name not provided";
    const reference = document.createElement("small");
    reference.textContent = item.recordUuid.slice(0, 8);
    applicant.append(applicantName, reference);
    const role = document.createElement("td");
    const company = document.createElement("strong");
    company.textContent = item.company;
    const position = document.createElement("small");
    position.textContent = item.role;
    role.append(company, position);
    const fit = document.createElement("td");
    const fitPill = document.createElement("span");
    fitPill.className = "fit-pill";
    fitPill.textContent = `${item.fitScore}%`;
    fit.append(fitPill);
    const date = document.createElement("td");
    date.textContent = formatDate(item.createdAt);
    const actions = document.createElement("td");
    const actionWrap = document.createElement("div");
    actionWrap.className = "row-actions";
    const view = document.createElement("button");
    view.type = "button";
    view.textContent = "View";
    view.addEventListener("click", () => showRecord(item));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteRecord(item));
    actionWrap.append(view, remove);
    actions.append(actionWrap);
    row.append(applicant, role, fit, date, actions);
    body.append(row);
  });
}

function renderTags(container, items, missing = false) {
  container.replaceChildren();
  if (!items.length) {
    const text = document.createElement("span");
    text.className = "message";
    text.textContent = "None listed";
    container.append(text);
    return;
  }
  items.forEach(item => {
    const tag = document.createElement("span");
    tag.className = `tag${missing ? " missing" : ""}`;
    tag.textContent = item;
    container.append(tag);
  });
}

function showRecord(item) {
  selectedRecord = item;
  $("#detailTitle").textContent = `${item.role} · ${item.company}`;
  $("#detailMeta").textContent = `${item.candidateName || "Applicant name not provided"} · ${formatDate(item.createdAt)} · ${item.recordUuid}`;
  $("#detailJob").textContent = item.jobDescription;
  $("#detailScore").textContent = `${item.fitScore}% estimated match · ${item.confidence} evidence confidence`;
  renderTags($("#detailMatched"), item.matchedSkills);
  renderTags($("#detailMissing"), item.missingSkills, true);
  $("#detailSubject").textContent = item.subject;
  $("#detailBody").textContent = item.body;
  $("#detailCard").classList.remove("hidden");
  $("#detailCard").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function loadRecords() {
  const result = await api("/api/admin/records");
  records = result.records || [];
  renderStats(records);
  renderRecords();
}

async function deleteRecord(item) {
  if (!window.confirm(`Delete the record for ${item.company} — ${item.role}?`)) return;
  try {
    await api(`/api/admin/records/${item.id}`, { method: "DELETE" });
    if (selectedRecord?.id === item.id) $("#detailCard").classList.add("hidden");
    await loadRecords();
    showMessage($("#dashboardStatus"), "Record deleted.", "success");
  } catch (error) {
    showMessage($("#dashboardStatus"), error.message, "error");
  }
}

async function exportJson() {
  try {
    const result = await api("/api/admin/export");
    downloadFile(`emax-records-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(result, null, 2), "application/json");
    showMessage($("#dashboardStatus"), "JSON backup exported.", "success");
  } catch (error) {
    showMessage($("#dashboardStatus"), error.message, "error");
  }
}

function exportCsv() {
  const headers = ["Record ID", "Created At", "Applicant", "Company", "Role", "Fit Score", "Confidence", "Matched Skills", "Missing Skills", "Job Description", "Email Subject", "Email Body"];
  const rows = records.map(item => [item.recordUuid, item.createdAt, item.candidateName, item.company, item.role, item.fitScore, item.confidence, item.matchedSkills.join("; "), item.missingSkills.join("; "), item.jobDescription, item.subject, item.body]);
  const csv = [headers, ...rows].map(row => row.map(escapeCsv).join(",")).join("\r\n");
  downloadFile(`emax-records-${new Date().toISOString().slice(0, 10)}.csv`, `\uFEFF${csv}`, "text/csv;charset=utf-8");
  showMessage($("#dashboardStatus"), "CSV export downloaded.", "success");
}

async function importJson(file) {
  if (!file) return;
  try {
    const payload = JSON.parse(await file.text());
    const result = await api("/api/admin/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    await loadRecords();
    showMessage($("#dashboardStatus"), `Import complete: ${result.imported} added, ${result.skipped} duplicate records skipped.`, "success");
  } catch (error) {
    showMessage($("#dashboardStatus"), error.message || "Could not import this JSON file.", "error");
  } finally {
    $("#importFile").value = "";
  }
}

$("#loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  showMessage($("#loginStatus"), "Signing in…");
  try {
    const result = await api("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: $("#username").value.trim(), password: $("#password").value })
    });
    $("#password").value = "";
    showDashboard(result.username);
    await loadRecords();
  } catch (error) {
    showMessage($("#loginStatus"), error.message, "error");
  }
});

$("#logoutBtn").addEventListener("click", async () => {
  try { await api("/api/admin/logout", { method: "POST" }); } catch { /* The session may already have expired. */ }
  showLogin();
});
$("#searchInput").addEventListener("input", renderRecords);
$("#exportJsonBtn").addEventListener("click", exportJson);
$("#exportCsvBtn").addEventListener("click", exportCsv);
$("#importFile").addEventListener("change", event => importJson(event.target.files[0]));
$("#closeDetailBtn").addEventListener("click", () => $("#detailCard").classList.add("hidden"));
$("#deleteAllBtn").addEventListener("click", async () => {
  if (!records.length || !window.confirm("Permanently delete every stored application record? This cannot be undone.")) return;
  try {
    const result = await api("/api/admin/records", { method: "DELETE" });
    $("#detailCard").classList.add("hidden");
    await loadRecords();
    showMessage($("#dashboardStatus"), `${result.deleted} records deleted.`, "success");
  } catch (error) {
    showMessage($("#dashboardStatus"), error.message, "error");
  }
});

(async function initialise() {
  try {
    const result = await api("/api/admin/me");
    showDashboard(result.username);
    await loadRecords();
  } catch {
    showLogin();
  }
})();
