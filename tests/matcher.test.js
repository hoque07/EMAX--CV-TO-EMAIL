import test from "node:test";
import assert from "node:assert/strict";
import { analyseMatch, analyseReferenceStyle, detectSkills, extractApplicantName, extractJobDetails, extractYears, generateEmail } from "../public/site/src/matcher.js";

const cv = `TANVIR NIBIR
Content Planner | Digital Content Strategist
6+ years of experience in digital media, content strategy and visual storytelling.
Developed monthly content calendars and social media strategies for multiple brands.
Used Canva, CapCut, Facebook, Instagram, LinkedIn and ChatGPT.
Completed 220+ creative projects across 15+ industries.
Helped grow a brand to 10K followers and 300K views.
Bachelor of Science in Computer Science and Engineering.`;

const job = `Job Opportunity – [**Don Sumdany Facilitation**](https://www.linkedin.com/company/don-sumdany-facilitation/) & Consultancy!
Position: Sr. Executive – Social Media
Salary: BDT 30,000 – 40,000
We are looking for a creative social media professional.
Key Responsibilities:
- Manage five official company social media pages across Facebook, LinkedIn, and Instagram.
- Develop content strategies, monthly calendars, creative ideas, captions, and promotional content.
- Create social media graphics using Canva and edit reels using CapCut.
- Monitor page performance, audience engagement, lead generation, and prepare regular reports.
Education: Bachelor's degree in Marketing or a relevant discipline.
Requirements: 2–3 years of proven experience in social media management.
Send your CV to recruitment@donsumdany.com.`;

test("detects skills supported by the CV", () => {
  const skills = detectSkills(cv);
  assert.ok(skills.includes("Content strategy"));
  assert.ok(skills.includes("Canva"));
  assert.ok(skills.includes("CapCut"));
  assert.ok(!skills.includes("Meta Ads Manager"));
});

test("extracts company, role and recruitment email from a pasted circular", () => {
  const details = extractJobDetails(job);
  assert.match(details.company, /Don Sumdany Facilitation.*Consultancy/i);
  assert.match(details.role, /Sr\. Executive.*Social Media/i);
  assert.equal(details.email, "recruitment@donsumdany.com");
});

test("extracts applicant name and normalises Unicode bold text in job circulars", () => {
  assert.equal(extractApplicantName(cv), "TANVIR NIBIR");
  assert.equal(extractYears(cv).years, 6);
  assert.equal(extractYears(job).years, 2);
  assert.equal(extractYears("Requirement: 𝟐–𝟑 years of proven experience").years, 2);
  const details = extractJobDetails("Job Opportunity – Example Group\nPosition: 𝐒𝐫. 𝐄𝐱𝐞𝐜𝐮𝐭𝐢𝐯𝐞 – 𝐒𝐨𝐜𝐢𝐚𝐥 𝐌𝐞𝐝𝐢𝐚");
  assert.equal(details.role, "Sr. Executive – Social Media");
});

test("returns a bounded fit score and identifies unsupported requirements", () => {
  const result = analyseMatch(cv, job);
  assert.ok(result.score >= 0 && result.score <= 100);
  assert.ok(result.matchedSkills.includes("Canva"));
  assert.ok(result.matchedSkills.includes("CapCut"));
  assert.ok(result.missingSkills.includes("Lead generation"));
  assert.ok(result.breakdown.reduce((sum, item) => sum + Number(item.weight.replace("%", "")), 0) === 100);
});

test("generates a tailored email using company, role and CV evidence", () => {
  const analysis = analyseMatch(cv, job);
  const email = generateEmail({
    applicantName: "Tanvir Nibir",
    company: "Don Sumdany Facilitation & Consultancy",
    role: "Sr. Executive – Social Media",
    recipientEmail: "recruitment@donsumdany.com",
    analysis
  });
  assert.match(email.subject, /Sr\. Executive/);
  assert.match(email.body, /Don Sumdany Facilitation/);
  assert.match(email.body, /220\+ creative projects/);
  assert.match(email.body, /Canva/);
  assert.doesNotMatch(email.body, /Meta Ads Manager/);
});

test("uses a reference email's tone and list style while keeping facts from the application", () => {
  const referenceStyle = analyseReferenceStyle([
    "Subject: Private example", "", "Hi Alex!", "",
    "I'm excited to apply at Northwind.", "", "1) My team raised $4 million.",
    "", "Cheers,", "Jordan Example", "jordan@example.test"
  ].join("\r\n"));
  const email = generateEmail({
    applicantName: "Tanvir Nibir", company: "Target Company", role: "Social Media Executive",
    recipientEmail: "hiring@example.test", analysis: analyseMatch(cv, job), referenceStyle
  });
  assert.equal(email.subject, "Application for Social Media Executive | Tanvir Nibir");
  assert.equal(email.recipientEmail, "hiring@example.test");
  assert.match(email.body, /^Hi Hiring Team!\n\nI'm excited to apply for Social Media Executive at Target Company\./);
  assert.match(email.body, /^1\) Used Canva, CapCut/m);
  assert.match(email.body, /Cheers,\nTanvir Nibir$/);
  assert.doesNotMatch(email.body, /Alex|Northwind|Jordan|jordan@example|\$4 million/);
});

test("keeps the default draft when the optional reference is blank", () => {
  const options = { analysis: analyseMatch(cv, job), tone: "concise" };
  const referenceStyle = analyseReferenceStyle(" \n Subject: An empty forwarded sample\n");
  assert.equal(referenceStyle, null);
  assert.deepEqual(generateEmail({ ...options, referenceStyle }), generateEmail(options));
});
