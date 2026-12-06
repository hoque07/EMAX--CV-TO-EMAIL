const SKILLS = [
  { name: "Social media management", aliases: ["social media management", "manage social media", "managing social media", "social media pages", "social media manager", "page management"] },
  { name: "Social media strategy", aliases: ["social media strategy", "social media strategies", "social strategy"] },
  { name: "Content strategy", aliases: ["content strategy", "content strategist", "content strategies"] },
  { name: "Content planning", aliases: ["content planning", "content plan", "content pipeline"] },
  { name: "Content calendar", aliases: ["content calendar", "content calendars", "monthly calendar", "editorial calendar"] },
  { name: "Content writing", aliases: ["content writing", "content writer", "writing content"] },
  { name: "Copywriting", aliases: ["copywriting", "copywriter", "ad copy", "captions"] },
  { name: "Scriptwriting", aliases: ["scriptwriting", "script writing", "script development", "video scripts"] },
  { name: "Digital marketing", aliases: ["digital marketing", "online marketing"] },
  { name: "Campaign planning", aliases: ["campaign planning", "campaign strategy", "campaign execution", "marketing campaigns"] },
  { name: "Paid advertising", aliases: ["paid advertising", "digital advertising", "online advertising", "paid campaigns"] },
  { name: "Meta Business Suite", aliases: ["meta business suite", "facebook business suite"] },
  { name: "Meta Ads Manager", aliases: ["meta ads manager", "facebook ads manager", "ads manager"] },
  { name: "Facebook Ads", aliases: ["facebook ads", "meta ads", "facebook advertising"] },
  { name: "Facebook", aliases: ["facebook", "fb page", "facebook page"] },
  { name: "Instagram", aliases: ["instagram", "instagram page"] },
  { name: "LinkedIn", aliases: ["linkedin", "linkedin page"] },
  { name: "YouTube Studio", aliases: ["youtube studio"] },
  { name: "Canva", aliases: ["canva"] },
  { name: "CapCut", aliases: ["capcut", "cap cut"] },
  { name: "Figma", aliases: ["figma"] },
  { name: "Video editing", aliases: ["video editing", "video editor", "editing videos"] },
  { name: "Short-form video", aliases: ["short form video", "short-form video", "short videos"] },
  { name: "Reels production", aliases: ["reels", "instagram reels", "facebook reels"] },
  { name: "Visual storytelling", aliases: ["visual storytelling", "visual story"] },
  { name: "Brand communication", aliases: ["brand communication", "brand communications", "brand messaging"] },
  { name: "Brand strategy", aliases: ["brand strategy", "branding"] },
  { name: "Audience engagement", aliases: ["audience engagement", "community engagement"] },
  { name: "Community management", aliases: ["community management", "online community", "community manager"] },
  { name: "Audience research", aliases: ["audience research", "audience analysis", "audience insights"] },
  { name: "Competitor research", aliases: ["competitor research", "competitor analysis", "competitive analysis"] },
  { name: "Performance analysis", aliases: ["performance analysis", "performance tracking", "campaign performance"] },
  { name: "Reporting", aliases: ["reporting", "reports", "performance reports", "monthly reports"] },
  { name: "Lead generation", aliases: ["lead generation", "lead gen", "generating leads"] },
  { name: "SEO", aliases: ["search engine optimization", "seo"] },
  { name: "Google Analytics", aliases: ["google analytics", "ga4"] },
  { name: "Analytics", aliases: ["analytics", "data analysis", "data analytics"] },
  { name: "AI tools", aliases: ["ai tools", "artificial intelligence tools", "ai assisted", "ai-powered tools"] },
  { name: "ChatGPT", aliases: ["chatgpt", "chat gpt"] },
  { name: "Gemini", aliases: ["gemini"] },
  { name: "Claude", aliases: ["claude"] },
  { name: "Email marketing", aliases: ["email marketing", "email campaigns"] },
  { name: "Project management", aliases: ["project management", "project manager", "project coordination"] },
  { name: "Team leadership", aliases: ["team leadership", "team leader", "leading teams", "team management"] },
  { name: "Stakeholder coordination", aliases: ["stakeholder coordination", "stakeholder management", "stakeholders"] },
  { name: "Client coordination", aliases: ["client coordination", "client communication", "client management"] },
  { name: "Communication", aliases: ["communication skills", "written communication", "verbal communication"] },
  { name: "Presentation", aliases: ["presentation skills", "presentations"] },
  { name: "Documentation", aliases: ["documentation", "document preparation", "technical documentation"] },
  { name: "Customer service", aliases: ["customer service", "customer support", "client service"] },
  { name: "Sales", aliases: ["sales", "selling", "sales strategy"] },
  { name: "HTML", aliases: ["html"] },
  { name: "CSS", aliases: ["css"] },
  { name: "JavaScript", aliases: ["javascript", "js"] },
  { name: "TypeScript", aliases: ["typescript"] },
  { name: "React", aliases: ["react", "react.js", "reactjs"] },
  { name: "Node.js", aliases: ["node.js", "nodejs"] },
  { name: "Express.js", aliases: ["express.js", "expressjs"] },
  { name: "PHP", aliases: ["php"] },
  { name: "Laravel", aliases: ["laravel"] },
  { name: "MySQL", aliases: ["mysql"] },
  { name: "Python", aliases: ["python"] },
  { name: "Java", aliases: ["java"] },
  { name: "C++", aliases: ["c++", "cpp"] },
  { name: "C#", aliases: ["c#", "c sharp"] },
  { name: "Git", aliases: ["git", "github"] },
  { name: "REST API", aliases: ["rest api", "restful api", "rest apis"] },
  { name: "SQL", aliases: ["sql", "structured query language"] },
  { name: "Machine learning", aliases: ["machine learning", "ml models", "machine-learning"] },
  { name: "Power BI", aliases: ["power bi", "powerbi"] },
  { name: "Excel", aliases: ["microsoft excel", "excel"] },
  { name: "WordPress", aliases: ["wordpress", "word press"] },
  { name: "UI/UX design", aliases: ["ui ux", "ui/ux", "user experience design", "user interface design"] },
  { name: "Graphic design", aliases: ["graphic design", "graphic designer", "design graphics"] },
  { name: "Photography", aliases: ["photography", "photographer"] },
  { name: "Podcast production", aliases: ["podcast production", "podcast content", "podcast recording"] },
  { name: "Production coordination", aliases: ["production coordination", "production coordinator", "shoot coordination"] },
  { name: "Content scheduling", aliases: ["content scheduling", "scheduling posts", "post scheduling"] },
  { name: "Publishing", aliases: ["publishing", "content publishing", "publish content"] },
  { name: "Research", aliases: ["research skills", "research and analysis", "research"] },
  { name: "Problem solving", aliases: ["problem solving", "problem-solving"] },
  { name: "Time management", aliases: ["time management", "deadline management"] },
  { name: "Microsoft Office", aliases: ["microsoft office", "ms office"] },
  { name: "Negotiation", aliases: ["negotiation", "negotiating"] },
  { name: "Training and facilitation", aliases: ["training", "facilitation", "workshop facilitation"] }
];

const STOP_WORDS = new Set("a an and are as at be been being by can could did do does for from had has have how i if in into is it its may might must of on or our should so than that the their them then there these they this to was we were what when where which who will with would you your about across after against also any based both each either every few further more most other some such only own same very experience required requirements responsibilities responsibility knowledge skills skill ability abilities work working role position candidate team company organisation organization".split(" "));

export function normalizeText(value = "") {
  return String(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9+#]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsPhrase(text, phrase) {
  const haystack = ` ${normalizeText(text)} `;
  const needle = ` ${normalizeText(phrase)} `;
  return needle.trim().length > 0 && haystack.includes(needle);
}

export function detectSkills(text = "") {
  return SKILLS.filter(skill => skill.aliases.some(alias => containsPhrase(text, alias))).map(skill => skill.name);
}

export function extractYears(text = "") {
  const source = String(text).normalize("NFKC");
  const matches = [...source.matchAll(/\b(\d+(?:\.\d+)?)\s*(\+|to|-|–)?\s*(\d+)?\s*years?\b/gi)];
  if (!matches.length) return null;
  const first = matches.find(match => /experience|professional|career|worked|work history/i.test(source.slice(Math.max(0, match.index - 55), match.index + 25))) || matches[0];
  const years = Number(first[1]);
  const isRange = Boolean(first[2] && first[2] !== "+" && first[3]);
  return { years, display: `${first[1]}${first[2] === "+" ? "+" : isRange ? `-${first[3]}` : ""} years`, isRange };
}

function cleanLine(line) {
  return String(line)
    .normalize("NFKC")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/^\s*(?:[-•*]\s*|\d+[.)]\s*)/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractJobDetails(text = "") {
  const rawLines = String(text).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const lines = rawLines.map(cleanLine);
  const findValue = pattern => {
    const line = lines.find(item => pattern.test(item));
    return line ? line.replace(pattern, "").replace(/^[-:|\s]+/, "").replace(/[.!]+$/, "").trim() : "";
  };

  let company = findValue(/^(?:company|organization|organisation|employer|company name)\s*[:\-|]/i);
  let role = findValue(/^(?:position|job title|role|vacancy|designation)\s*[:\-|]/i);

  if (!company) {
    const heading = lines.slice(0, 6).find(line => /job opportunity|career opportunity|we are hiring|hiring for/i.test(line));
    if (heading) {
      company = heading
        .replace(/^(?:job|career) opportunity\s*[-–—:|]?\s*/i, "")
        .replace(/^we are hiring\s*/i, "")
        .replace(/^hiring for\s*/i, "")
        .replace(/[.!]+$/, "")
        .trim();
      company = company.replace(/^\[|\]$/g, "");
    }
  }

  if (!company) {
    const firstLines = lines.slice(0, 4);
    company = firstLines.find(line => line.length > 3 && line.length < 90 && !/^(position|role|salary|job location|application deadline|responsibilities|requirements|education|experience)\b/i.test(line)) || "";
  }

  if (!role) {
    const firstText = lines.slice(0, 8).join(" ");
    const roleMatch = firstText.match(/(?:position|job title|role|designation)\s*[:\-–—]\s*([^.!\n]+)/i);
    if (roleMatch) role = roleMatch[1].trim();
  }

  const emails = String(text).match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  return {
    company: company.replace(/[!]+$/, "").trim(),
    role: role.replace(/[!]+$/, "").trim(),
    email: emails[0] || ""
  };
}

export function extractApplicantName(text = "") {
  const lines = String(text).normalize("NFKC").split(/\r?\n/).map(line => line.trim()).filter(Boolean).slice(0, 15);
  const excluded = /resume|curriculum vitae|cv|phone|email|linkedin|portfolio|address|dhaka|bangladesh|http|www\.|@|\+?\d[\d ()-]{6,}|content planner|software engineer|professional summary|profile/i;
  const candidate = lines.find(line => !excluded.test(line) && /^[A-Za-z][A-Za-z .'-]{2,48}$/.test(line) && line.split(/\s+/).length >= 2);
  return candidate ? candidate.replace(/\s+/g, " ").trim() : "";
}

export function extractEducationEvidence(text = "") {
  const lines = String(text).normalize("NFKC").split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  return lines.find(line => /\b(bachelor|bsc|b\.s\.|bba|master|msc|m\.s\.|mba|phd|doctorate|diploma|degree)\b/i.test(line)) || "";
}

function significantWords(text = "") {
  return new Set(normalizeText(text).split(" ").filter(word => word.length > 2 && !STOP_WORDS.has(word) && !/^\d+$/.test(word)));
}

function extractResponsibilityLines(text = "") {
  const lines = String(text).split(/\r?\n|(?<=[.!?])\s+/)
    .map(cleanLine)
    .filter(line => line.length >= 25 && line.length <= 320);
  const signals = /responsib|manage|develop|create|build|plan|monitor|analyse|analyze|coordinate|execute|support|lead|handle|prepare|conduct|experience|knowledge|proficien|skill|require|qualification|ability|familiar|report|maintain|implement|work with|deliver|design|write|produce|research/i;
  return [...new Set(lines.filter(line => signals.test(line)))].slice(0, 40);
}

function responsibilityScore(jobText, cvText) {
  const lines = extractResponsibilityLines(jobText);
  if (!lines.length) return { score: 60, supported: 0, total: 0 };
  const cvWords = significantWords(cvText);
  const lineScores = lines.map(line => {
    const words = [...significantWords(line)];
    if (!words.length) return 0;
    const overlap = words.filter(word => cvWords.has(word)).length;
    return overlap / words.length;
  });
  const top = [...lineScores].sort((a, b) => b - a).slice(0, Math.min(8, lineScores.length));
  const score = Math.round((top.reduce((sum, value) => sum + value, 0) / top.length) * 100);
  return { score, supported: lineScores.filter(value => value >= 0.2).length, total: lines.length };
}

function educationScore(jobText, cvText) {
  const educationTerms = /\b(bachelor|bachelors|bsc|b\.s\.|bba|master|masters|msc|m\.s\.|mba|phd|doctorate|diploma|degree)\b/i;
  if (!educationTerms.test(jobText)) return { score: 70, label: "The posting does not specify a degree requirement" };
  if (!educationTerms.test(cvText)) return { score: 25, label: "No degree evidence found in the CV text" };
  const jobLevel = (String(jobText).match(/\b(bachelor|bachelors|bsc|bba|master|masters|msc|mba|phd|doctorate|diploma)\b/i) || [])[0] || "";
  const cvLevel = (String(cvText).match(/\b(bachelor|bachelors|bsc|bba|master|masters|msc|mba|phd|doctorate|diploma)\b/i) || [])[0] || "";
  const sameLevel = /bachelor|bsc|bba/i.test(jobLevel) && /bachelor|bsc|bba/i.test(cvLevel)
    || /master|msc|mba/i.test(jobLevel) && /master|msc|mba/i.test(cvLevel)
    || /phd|doctorate/i.test(jobLevel) && /phd|doctorate/i.test(cvLevel)
    || /diploma/i.test(jobLevel) && /diploma/i.test(cvLevel);
  return { score: sameLevel ? 100 : 55, label: sameLevel ? "The degree level appears aligned" : "A degree is listed, but its level may differ from the posting" };
}

export function extractEvidence(text = "", jobSkills = [], limit = 5) {
  const lines = String(text).split(/\r?\n/)
    .map(line => line.replace(/^\s*(?:[-*•]\s*|\d+[.)]\s*)/, "").trim())
    .filter(line => line.length >= 35 && line.length <= 280 && !/\b\d+\+?\s*years?\s+of\s+experience\b/i.test(line));
  const evidenceVerbs = /\b(achieved|awarded|built|completed|contributed|created|developed|generated|grew|helped|increased|led|managed|planned|produced|supported|worked|coordinated|delivered|launched|improved)\b/i;
  const metric = /\d|%|million|thousand|award|followers|views|engagement|projects|industries/i;
  const scored = lines.map(line => {
    const matched = jobSkills.filter(skill => containsPhrase(line, skill)).length;
    const score = matched * 5 + (metric.test(line) ? 3 : 0) + (evidenceVerbs.test(line) ? 2 : 0);
    return { line, score };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score);
  const seen = new Set();
  return scored.filter(item => {
    const key = normalizeText(item.line);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, limit).map(item => item.line);
}

export function analyseMatch(cvText, jobText) {
  const cvSkills = detectSkills(cvText);
  const jobSkills = detectSkills(jobText);
  const matchedSkills = jobSkills.filter(skill => cvSkills.includes(skill));
  const missingSkills = jobSkills.filter(skill => !cvSkills.includes(skill));
  const skillScore = jobSkills.length ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 50;
  const requiredYears = extractYears(jobText);
  const cvYears = extractYears(cvText);
  let experienceScore = 70;
  let experienceLabel = "No explicit years-of-experience requirement was identified";
  if (requiredYears && cvYears) {
    experienceScore = Math.min(100, Math.round((cvYears.years / requiredYears.years) * 100));
    experienceLabel = `${cvYears.display} identified in the CV; posting asks for ${requiredYears.display}`;
  } else if (requiredYears && !cvYears) {
    experienceScore = 35;
    experienceLabel = "The posting specifies years of experience, but none were clearly identified in the CV";
  } else if (!requiredYears && cvYears) {
    experienceScore = 85;
    experienceLabel = `${cvYears.display} identified in the CV; no duration requirement was specified`;
  }
  const education = educationScore(jobText, cvText);
  const responsibilities = responsibilityScore(jobText, cvText);
  const score = Math.round(skillScore * 0.5 + experienceScore * 0.2 + education.score * 0.1 + responsibilities.score * 0.2);
  const confidence = jobSkills.length >= 8 && cvSkills.length >= 8 ? "High" : jobSkills.length >= 3 && cvSkills.length >= 3 ? "Medium" : "Low";
  return {
    score,
    confidence,
    matchedSkills,
    missingSkills,
    jobSkills,
    cvSkills,
    breakdown: [
      { label: "Skill coverage", score: skillScore, weight: "50%" },
      { label: "Experience evidence", score: experienceScore, weight: "20%" },
      { label: "Education alignment", score: education.score, weight: "10%" },
      { label: "Responsibility overlap", score: responsibilities.score, weight: "20%" }
    ],
    experienceLabel,
    educationLabel: education.label,
    responsibilityLabel: responsibilities.total
      ? `${responsibilities.supported} of ${responsibilities.total} job requirement lines show meaningful text overlap`
      : "No responsibility lines could be assessed",
    requiredYears,
    cvYears,
    evidence: extractEvidence(cvText, matchedSkills, 5),
    educationEvidence: extractEducationEvidence(cvText)
  };
}

function joinNatural(items) {
  if (items.length <= 1) return items[0] || "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

const greetingPattern = /^(to whom it may concern|dear|hello|hi|greetings|hey)(?:\s|[,:!]|$)/i;
const signOffs = ["Best regards", "Kind regards", "Warm regards", "Many thanks", "With appreciation", "Yours sincerely", "Yours faithfully", "All the best", "Sincerely", "Respectfully", "Thank you", "Thanks", "Regards", "Best", "Cheers"];

export function analyseReferenceStyle(sample) {
  const lines = String(sample || "").trim().split(/\r\n?|\n/).map(line => line.trim());
  while (lines.length && (!lines[0] || /^(?:subject|from|to|cc|date|sent):/i.test(lines[0]))) lines.shift();
  const greeting = lines[0]?.match(greetingPattern)?.[1].toLowerCase();
  const closingIndex = lines.findLastIndex(line => signOffs.some(signOff => signOff.toLowerCase() === line.toLowerCase().replace(/[,!.]$/, "")));
  const closingLine = (lines[closingIndex] || "").replace(/[,!.]$/, "");
  const signOff = signOffs.find(option => option.toLowerCase() === closingLine.toLowerCase());
  const bodyLines = lines.slice(greeting ? 1 : 0, closingIndex < 0 ? lines.length : closingIndex);
  const body = bodyLines.filter(line => !line.startsWith(">")).join("\n").trim();
  if (!greeting && !signOff && !/\p{L}/u.test(body)) return null;

  const words = body ? body.split(/\s+/).length : 0;
  const list = body.match(/^([-*•]|\d+[.)])\s+\S/m)?.[1];
  const formal = greeting === "to whom it may concern" || /\b(?:please accept|i wish to|i would like to submit|i am writing to express|hereby)\b/i.test(body);
  const warm = ["hello", "hi", "hey"].includes(greeting) || /\b(?:i hope|i(?:'|’)m excited|i am excited|thrilled)\b/i.test(body);
  return {
    greeting,
    greetingPunctuation: lines[0]?.match(/[:,!]$/)?.[0] || ",",
    signOff,
    signOffPunctuation: closingIndex >= 0 && /[,!.]$/.test(lines[closingIndex]) ? lines[closingIndex].slice(-1) : "",
    length: words < 65 ? "short" : words >= 145 ? "long" : "standard",
    list: list && /^\d/.test(list) ? list.slice(-1) : list,
    compact: Boolean(body) && !/\n\s*\n/.test(body),
    voice: formal ? "formal" : warm ? "warm" : "direct"
  };
}

function formatReferenceDraft({ name, company, role, analysis, style }) {
  const greetings = { dear: "Dear Hiring Team", hello: "Hello Hiring Team", hi: "Hi Hiring Team", hey: "Hey Hiring Team", greetings: "Greetings", "to whom it may concern": "To whom it may concern" };
  const greeting = `${greetings[style.greeting] || "Dear Hiring Team"}${style.greetingPunctuation}`;
  const openings = {
    formal: `Please accept my application for ${role} at ${company}.`,
    warm: `I'm excited to apply for ${role} at ${company}.`,
    direct: `I am applying for ${role} at ${company}.`
  };
  const isShort = style.length === "short";
  const isLong = style.length === "long";
  const skills = analysis.matchedSkills.slice(0, isShort ? 3 : 5).map(skill => skill.toLowerCase());
  const evidence = analysis.evidence.slice(0, isShort ? 1 : isLong ? 3 : 2);
  const education = analysis.educationEvidence?.trim();
  const details = [
    !isShort && analysis.cvYears ? `I bring ${analysis.cvYears.display} of experience.` : "",
    skills.length ? `My experience includes ${joinNatural(skills)}.` : "",
    isLong && education && education.length <= 160 ? `My educational background includes ${education.replace(/[.]+$/, "")}.` : ""
  ].filter(Boolean).join(" ");
  const highlights = style.list && evidence.length
    ? `Relevant experience from my CV:\n${evidence.map((item, index) => `${/[.)]/.test(style.list) ? `${index + 1}${style.list}` : style.list} ${item}`).join("\n")}`
    : evidence.length ? `Relevant examples from my CV include the following: ${evidence.map(item => /[.!?]$/.test(item) ? item : `${item}.`).join(" ")}` : "";
  const closing = isShort ? "Thank you for considering my application." : "Thank you for considering my application. I would welcome the opportunity to discuss how I could contribute to your team.";
  const signOff = style.signOff ? `${style.signOff}${style.signOffPunctuation}` : "Best regards,";
  const paragraphs = [openings[style.voice], details, highlights, closing].filter(Boolean);
  const body = style.compact && !style.list ? paragraphs.join(" ") : paragraphs.join(style.compact ? "\n" : "\n\n");
  return `${greeting}\n\n${body}\n\n${signOff}\n${name}`;
}

export function generateEmail({ applicantName, company, role, recipientEmail = "", analysis, tone = "professional", referenceStyle = null }) {
  const safeName = String(applicantName || "").trim() || "[Your Name]";
  const safeCompany = String(company || "").trim() || "your organisation";
  const safeRole = String(role || "").trim() || "the advertised position";
  const subject = `Application for ${safeRole} | ${safeName}`;
  const to = String(recipientEmail || "").trim();
  if (referenceStyle) {
    const body = formatReferenceDraft({ name: safeName, company: safeCompany, role: safeRole, analysis, style: referenceStyle });
    return { subject, body, recipientEmail: to };
  }
  const matched = analysis.matchedSkills.slice(0, tone === "concise" ? 3 : 5);
  const evidence = analysis.evidence.slice(0, tone === "concise" ? 1 : 2);
  const skillLine = matched.length
    ? `My CV demonstrates relevant experience in ${joinNatural(matched.map(skill => skill.toLowerCase()))}.`
    : "My professional background includes transferable experience relevant to the responsibilities outlined in the vacancy.";
  const experienceLine = analysis.cvYears
    ? `I bring ${analysis.cvYears.display} of experience, including work relevant to this opportunity.`
    : "My professional experience has helped me develop skills relevant to this opportunity.";
  const educationLine = analysis.educationEvidence
    ? `My educational background includes ${analysis.educationEvidence.replace(/[.]+$/, "")}.`
    : "";
  const opening = tone === "confident"
    ? `I am pleased to submit my application for the ${safeRole} position at ${safeCompany}.`
    : `I am writing to apply for the ${safeRole} position at ${safeCompany}.`;
  const closing = tone === "concise"
    ? "I would appreciate the opportunity to discuss my suitability. Thank you for your consideration."
    : "I would welcome the opportunity to discuss how my experience and relevant strengths could contribute to your team. Thank you for your time and consideration.";
  const evidenceText = evidence.length
    ? `A few relevant highlights from my experience include:\n${evidence.map(item => `- ${item}`).join("\n")}`
    : "I would be pleased to discuss specific examples of my work and how they relate to your team's needs.";
  const body = [
    "Dear Hiring Team,",
    "",
    opening,
    "",
    `${experienceLine} ${skillLine}`,
    educationLine,
    "",
    evidenceText,
    "",
    closing,
    "",
    "Best regards,",
    safeName
  ].filter((line, index, all) => line !== "" || (index > 0 && all[index - 1] !== "")).join("\n");
  return { subject, body, recipientEmail: to };
}
