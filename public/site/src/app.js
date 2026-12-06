import { analyseMatch, analyseReferenceStyle, extractApplicantName, extractJobDetails, generateEmail } from "./matcher.js";
import { initInterfaceMotion, reducedMotion } from "./motion.js?v=1.2.0";

const $ = selector => document.querySelector(selector);
const state = { cvText: "", cvFileName: "", analysis: null, email: null, referenceStyle: null, recordSaved: false };
const maxFileBytes = 15 * 1024 * 1024;
const consentVersion = "cv2career-record-consent-v1-2026-12";

const cvFile = $("#cvFile");
const dropZone = $("#dropZone");
const jobDescription = $("#jobDescription");
const analyzeBtn = $("#analyzeBtn");
const saveRecordBtn = $("#saveRecordBtn");
const referenceEmail = $("#referenceEmail");
const referenceStatus = $("#referenceStatus");
const emailTone = $("#emailTone");
const removeReferenceBtn = $("#removeReferenceBtn");

function setStatus(element, message, type = "") {
  element.textContent = message;
  element.className = `status-line ${type}`.trim();
}

function updateAnalyzeButton() {
  analyzeBtn.disabled = !state.cvText.trim() || !jobDescription.value.trim();
}

function updateSaveButton() {
  saveRecordBtn.disabled = !state.analysis || !$("#shareConsent").checked || state.recordSaved;
}

function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

async function extractPdf(file) {
  if (!window.pdfjsLib) throw new Error("The PDF reader could not load. Check your internet connection and try again.");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await window.pdfjsLib.getDocument({ data }).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map(item => item.str).join(" "));
  }
  return pages.join("\n\n");
}

async function extractDocx(file) {
  if (!window.mammoth) throw new Error("The DOCX reader could not load. Check your internet connection and try again.");
  const result = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return result.value || "";
}

async function readCv(file) {
  if (!file) return;
  if (file.size > maxFileBytes) {
    setStatus($("#cvStatus"), "This file is larger than 15 MB. Choose a smaller file.", "error");
    return;
  }
  state.cvText = "";
  state.analysis = null;
  state.email = null;
  state.recordSaved = false;
  clearReference();
  $("#resultsSection").classList.add("hidden");
  $("#shareConsent").checked = false;
  updateSaveButton();
  const extension = file.name.split(".").pop().toLowerCase();
  setStatus($("#cvStatus"), "Extracting text from your CV…");
  try {
    let text = "";
    if (extension === "pdf") text = await extractPdf(file);
    else if (extension === "docx") text = await extractDocx(file);
    else if (extension === "txt") text = await file.text();
    else throw new Error("Unsupported file type. Upload a PDF, DOCX or TXT file.");

    text = text.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").trim();
    if (text.length < 40) throw new Error("Very little text was extracted. Scanned PDFs need OCR before they can be analysed.");

    state.cvText = text;
    state.cvFileName = file.name;
    state.analysis = null;
    state.email = null;
    state.recordSaved = false;
    $("#fileType").textContent = extension.toUpperCase();
    $("#fileName").textContent = file.name;
    $("#fileStats").textContent = `${countWords(text).toLocaleString()} words extracted`;
    $("#cvPreview").textContent = text;
    $("#applicantName").value = extractApplicantName(text);
    $("#cvDetails").classList.remove("hidden");
    $("#uploadTitle").textContent = "CV uploaded successfully";
    setStatus($("#cvStatus"), "Text extracted. Your CV remains in this browser tab.", "success");
    $("#resultsSection").classList.add("hidden");
    $("#shareConsent").checked = false;
    $("#saveStatus").textContent = "No record will be saved unless you opt in.";
  } catch (error) {
    state.cvText = "";
    state.cvFileName = "";
    state.analysis = null;
    state.email = null;
    state.recordSaved = false;
    cvFile.value = "";
    $("#cvDetails").classList.add("hidden");
    $("#resultsSection").classList.add("hidden");
    setStatus($("#cvStatus"), error.message || "Could not read this file.", "error");
  }
  updateAnalyzeButton();
  updateSaveButton();
}

function clearCv() {
  state.cvText = "";
  state.cvFileName = "";
  state.analysis = null;
  state.email = null;
  state.recordSaved = false;
  clearReference();
  cvFile.value = "";
  $("#cvDetails").classList.add("hidden");
  $("#uploadTitle").textContent = "Drop your CV here or browse files";
  setStatus($("#cvStatus"), "No CV uploaded yet.");
  $("#resultsSection").classList.add("hidden");
  $("#shareConsent").checked = false;
  updateAnalyzeButton();
  updateSaveButton();
}

function renderSkills(container, skills, type) {
  container.replaceChildren();
  if (!skills.length) {
    const empty = document.createElement("span");
    empty.className = "empty-state";
    empty.textContent = type === "matched" ? "No job skills were confidently identified in both texts." : "No additional gaps were detected by the current skill dictionary.";
    container.append(empty);
    return;
  }
  skills.forEach(skill => {
    const chip = document.createElement("span");
    chip.className = `skill-chip ${type}`;
    chip.textContent = skill;
    container.append(chip);
  });
}

function renderAnalysis(analysis, company, role) {
  const score = analysis.score;
  $("#fitScore").textContent = `${score}%`;
  const ringColor = score >= 75 ? "var(--green)" : score >= 50 ? "var(--amber)" : "var(--red)";
  const scoreRing = $("#scoreRing");
  scoreRing.style.setProperty("--score-color", ringColor);
  scoreRing.style.setProperty("--score-angle", `${score * 3.6}deg`);
  let label = "Early alignment";
  let description = "The CV shows limited text overlap with the listed requirements. Review the evidence and transferable skills.";
  if (score >= 80) {
    label = "Strong text alignment";
    description = "Your CV contains evidence that aligns with many of the requirements in this posting.";
  } else if (score >= 65) {
    label = "Good text alignment";
    description = "Your CV demonstrates a useful match, with some requirements to review.";
  } else if (score >= 45) {
    label = "Partial text alignment";
    description = "There is some overlap, but several requirements are not clearly evidenced in the CV text.";
  }
  $("#fitLabel").textContent = label;
  $("#fitDescription").textContent = description;
  $("#confidenceChip").textContent = `Evidence confidence: ${analysis.confidence}`;
  $("#analysisSubtitle").textContent = [role, company ? `at ${company}` : ""].filter(Boolean).join(" ") || "Based on evidence found in your CV and the job description.";
  $("#skillsCount").textContent = `${analysis.matchedSkills.length} / ${analysis.jobSkills.length} matched`;
  renderSkills($("#matchedSkills"), analysis.matchedSkills, "matched");
  renderSkills($("#missingSkills"), analysis.missingSkills, "missing");

  const breakdown = $("#scoreBreakdown");
  breakdown.replaceChildren();
  analysis.breakdown.forEach(item => {
    const row = document.createElement("div");
    row.className = "breakdown-row";
    const labelEl = document.createElement("span");
    labelEl.textContent = `${item.label} · ${item.weight}`;
    const track = document.createElement("div");
    track.className = "breakdown-track";
    const fill = document.createElement("div");
    fill.className = "breakdown-fill";
    fill.style.width = `${item.score}%`;
    track.append(fill);
    const value = document.createElement("span");
    value.className = "breakdown-value";
    value.textContent = `${item.score}%`;
    row.append(labelEl, track, value);
    breakdown.append(row);
  });

  const evidenceList = $("#evidenceList");
  evidenceList.replaceChildren();
  const evidence = analysis.evidence.length
    ? analysis.evidence
    : ["No achievement statement was confidently identified. Review the extracted CV and add relevant evidence manually if needed."];
  evidence.forEach(item => {
    const card = document.createElement("div");
    card.className = "evidence-item";
    const check = document.createElement("span");
    check.className = "evidence-check";
    check.setAttribute("aria-hidden", "true");
    check.setAttribute("data-motion-icon", "");
    check.textContent = "✓";
    const paragraph = document.createElement("p");
    paragraph.textContent = item;
    card.append(check, paragraph);
    evidenceList.append(card);
  });
  $("#gapNote").textContent = [analysis.experienceLabel, analysis.educationLabel, analysis.responsibilityLabel].filter(Boolean).join(". ") + ". These are text-based findings; check the original CV and job circular before making a decision.";
  $("#gapNote").classList.remove("hidden");
}

function buildEmail({ updateSubject = true } = {}) {
  if (!state.analysis) return;
  state.email = generateEmail({
    applicantName: $("#applicantName").value.trim(),
    company: $("#companyName").value.trim(),
    role: $("#jobTitle").value.trim(),
    recipientEmail: $("#recipientEmail").value.trim(),
    analysis: state.analysis,
    tone: emailTone.value,
    referenceStyle: state.referenceStyle
  });
  if (updateSubject) $("#emailSubject").value = state.email.subject;
  $("#emailBody").value = state.email.body;
  $("#emailTo").value = state.email.recipientEmail;
}

function clearReference() {
  state.referenceStyle = null;
  referenceEmail.value = "";
  referenceStatus.textContent = "";
  referenceStatus.classList.remove("error");
  emailTone.disabled = false;
  removeReferenceBtn.classList.add("hidden");
  $("#referenceSection").open = false;
}

function applyReference() {
  if (!state.analysis) return;
  const style = analyseReferenceStyle(referenceEmail.value);
  referenceStatus.classList.toggle("error", !style);
  if (!style) {
    referenceStatus.textContent = "Paste a sample email to apply its style.";
    referenceEmail.focus();
    return;
  }
  state.referenceStyle = style;
  emailTone.disabled = true;
  removeReferenceBtn.classList.remove("hidden");
  buildEmail({ updateSubject: false });
  markRecordDirty();
  $("#copyStatus").textContent = "";
  referenceStatus.textContent = "Reference style applied to the draft.";
}

function removeReference() {
  clearReference();
  $("#referenceSection").open = true;
  referenceEmail.focus();
  buildEmail({ updateSubject: false });
  markRecordDirty();
  $("#copyStatus").textContent = "";
  referenceStatus.textContent = "Reference removed. Your selected writing style is back in use.";
}

function runAnalysis() {
  const jobText = jobDescription.value.trim();
  if (!state.cvText || !jobText) return;
  const detected = extractJobDetails(jobText);
  if (!$("#companyName").value.trim() && detected.company) $("#companyName").value = detected.company;
  if (!$("#jobTitle").value.trim() && detected.role) $("#jobTitle").value = detected.role;
  if (!$("#recipientEmail").value.trim() && detected.email) $("#recipientEmail").value = detected.email;

  state.analysis = analyseMatch(state.cvText, jobText);
  state.recordSaved = false;
  $("#shareConsent").checked = false;
  $("#saveStatus").textContent = "No record will be saved unless you opt in.";
  renderAnalysis(state.analysis, $("#companyName").value.trim(), $("#jobTitle").value.trim());
  buildEmail();
  $("#copyStatus").textContent = "";
  $("#resultsSection").classList.remove("hidden");
  setStatus($("#analysisStatus"), "Analysis complete. Review the evidence and edit the email before sending.", "success");
  updateSaveButton();
  $("#resultsSection").scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth", block: "start" });
}

async function copyEmail() {
  const fullText = `To: ${$("#emailTo").value.trim() || "Not specified"}\nSubject: ${$("#emailSubject").value.trim()}\n\n${$("#emailBody").value.trim()}`;
  try {
    await navigator.clipboard.writeText(fullText);
    $("#copyStatus").textContent = "Application email copied.";
  } catch {
    const temporary = document.createElement("textarea");
    temporary.value = fullText;
    document.body.append(temporary);
    temporary.select();
    const copied = document.execCommand("copy");
    temporary.remove();
    $("#copyStatus").textContent = copied ? "Application email copied." : "Copy was blocked. Select and copy the email manually.";
  }
}

function downloadEmail() {
  const content = `To: ${$("#emailTo").value.trim() || "Not specified"}\nSubject: ${$("#emailSubject").value.trim()}\n\n${$("#emailBody").value.trim()}\n`;
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "emax-application-email.txt";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function apiUrl(path) {
  const base = String(window.CV2CAREER_CONFIG?.API_BASE_URL || "").replace(/\/$/, "");
  return `${base}${path}`;
}

async function saveRecord() {
  if (!state.analysis || !$("#shareConsent").checked || state.recordSaved) return;
  saveRecordBtn.disabled = true;
  $("#saveStatus").textContent = "Saving the application record…";
  try {
    const response = await fetch(apiUrl("/api/public/records"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        consent: true,
        consentVersion,
        candidateName: $("#applicantName").value.trim(),
        company: $("#companyName").value.trim(),
        role: $("#jobTitle").value.trim(),
        jobDescription: jobDescription.value.trim(),
        fitScore: state.analysis.score,
        confidence: state.analysis.confidence,
        matchedSkills: state.analysis.matchedSkills,
        missingSkills: state.analysis.missingSkills,
        subject: $("#emailSubject").value.trim(),
        body: $("#emailBody").value.trim()
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "The admin database is not available. Check the API configuration.");
    state.recordSaved = true;
    $("#saveStatus").textContent = `Saved for admin review. Record reference: ${result.recordId}.`;
  } catch (error) {
    $("#saveStatus").textContent = error.message || "Could not save the record.";
    saveRecordBtn.disabled = !$("#shareConsent").checked;
  }
}

function startAnotherJob() {
  jobDescription.value = "";
  $("#companyName").value = "";
  $("#jobTitle").value = "";
  $("#recipientEmail").value = "";
  $("#jobCharCount").textContent = "0";
  $("#resultsSection").classList.add("hidden");
  state.analysis = null;
  state.email = null;
  state.recordSaved = false;
  clearReference();
  $("#shareConsent").checked = false;
  $("#saveStatus").textContent = "No record will be saved unless you opt in.";
  setStatus($("#analysisStatus"), "Paste the next job description when ready.");
  updateAnalyzeButton();
  updateSaveButton();
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
}

cvFile.addEventListener("change", event => readCv(event.target.files[0]));
jobDescription.addEventListener("input", () => {
  $("#jobCharCount").textContent = jobDescription.value.length.toLocaleString();
  if (state.analysis) {
    state.analysis = null;
    state.email = null;
    state.recordSaved = false;
    $("#resultsSection").classList.add("hidden");
    $("#shareConsent").checked = false;
    $("#saveStatus").textContent = "Job description changed. Analyse again before saving.";
    updateSaveButton();
  }
  updateAnalyzeButton();
});
$("#removeCvBtn").addEventListener("click", clearCv);
analyzeBtn.addEventListener("click", runAnalysis);
$("#copyBtn").addEventListener("click", copyEmail);
$("#downloadBtn").addEventListener("click", downloadEmail);
$("#newJobBtn").addEventListener("click", startAnotherJob);
$("#saveRecordBtn").addEventListener("click", saveRecord);
$("#shareConsent").addEventListener("change", updateSaveButton);
emailTone.addEventListener("change", () => {
  buildEmail({ updateSubject: false });
  markRecordDirty();
  $("#copyStatus").textContent = "";
});
$("#applyReferenceBtn").addEventListener("click", applyReference);
removeReferenceBtn.addEventListener("click", removeReference);
function markRecordDirty() {
  if (!state.analysis) return;
  if (state.recordSaved) {
    state.recordSaved = false;
    $("#saveStatus").textContent = "The draft changed after saving. Save again to update the admin record.";
    updateSaveButton();
  }
}
["#applicantName", "#companyName", "#jobTitle"].forEach(selector => $(selector).addEventListener("input", () => {
  markRecordDirty();
  buildEmail();
}));
$("#recipientEmail").addEventListener("input", () => { $("#emailTo").value = $("#recipientEmail").value.trim(); });
["#emailSubject", "#emailBody"].forEach(selector => $(selector).addEventListener("input", markRecordDirty));

["dragenter", "dragover"].forEach(eventName => dropZone.addEventListener(eventName, event => {
  event.preventDefault();
  dropZone.classList.add("drag-over");
}));
["dragleave", "drop"].forEach(eventName => dropZone.addEventListener(eventName, event => {
  event.preventDefault();
  dropZone.classList.remove("drag-over");
}));
dropZone.addEventListener("drop", event => {
  const file = event.dataTransfer.files[0];
  if (file) readCv(file);
});

window.addEventListener("beforeunload", () => {
  state.cvText = "";
  state.analysis = null;
  state.email = null;
});

const adminLink = $("#adminLink");
const configuredApi = String(window.CV2CAREER_CONFIG?.API_BASE_URL || "").replace(/\/$/, "");
if (configuredApi) adminLink.href = `${configuredApi}/admin/`;
else if (window.CV2CAREER_CONFIG?.STATIC_SITE || window.location.hostname.endsWith(".github.io")) {
  adminLink.classList.add("hidden");
  $("#savePanel").classList.add("hidden");
  $("#recordPrivacy").classList.add("hidden");
}

initInterfaceMotion(".hero-copy, .hero-animation, .workspace-heading, .privacy-banner, .input-panel, .results-heading, .results-section .panel, .feature-strip, .feature-grid article");
