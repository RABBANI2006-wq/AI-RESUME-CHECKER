// Local, rule-based resume analysis. Runs fully in the browser.

export const ACTION_VERBS = [
  "achieved","built","created","designed","developed","delivered","drove","engineered","established",
  "improved","increased","reduced","launched","led","managed","migrated","optimized","owned","automated",
  "implemented","architected","analyzed","mentored","negotiated","scaled","streamlined","shipped",
  "resolved","spearheaded","initiated","integrated","deployed","refactored","coordinated","trained",
  "generated","boosted","cut","saved","won","published","presented","collaborated","produced","maintained",
];

export const WEAK_PHRASES = [
  "responsible for","worked on","helped with","helped to","duties included","assisted with","tried to",
  "various tasks","team player","hard worker","detail oriented","detail-oriented","go-getter",
  "results-driven","think outside the box","references available","hardworking","passionate about",
];

const SECTION_PATTERNS = {
  summary: /^(professional\s+)?(summary|objective|profile|about me)$/i,
  experience: /^(work\s+|professional\s+)?(experience|employment|employment history|work history)$/i,
  education: /^(education|academic background|academics|qualifications)$/i,
  skills: /^(technical\s+|key\s+)?(skills|technologies|tech stack|core competencies)$/i,
  projects: /^(personal\s+|academic\s+)?projects$/i,
  certifications: /^(certifications?|certificates|licenses)$/i,
};

const STOPWORDS = new Set(("a an the and or of to in for on with at by from as is are was were be been being this that these those " +
  "it its into over under about across your you we our their they he she his her will can may must should would could " +
  "have has had do does did not no yes if then than so such via per etc using use used work working experience " +
  "years year ability strong good great excellent required preferred plus including include related").split(" "));

const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

export function detectSections(text) {
  const found = {};
  for (const raw of text.split("\n")) {
    const line = raw.trim().replace(/[:\-–—_|]+$/g, "").trim();
    if (!line || line.length > 40) continue;
    for (const [key, re] of Object.entries(SECTION_PATTERNS)) {
      if (re.test(line)) found[key] = true;
    }
  }
  return found;
}

function tokenize(text) {
  return (text.toLowerCase().match(/[a-z][a-z0-9+#.\-]{1,}/g) || []).map((w) => w.replace(/[.\-]+$/g, ""));
}

export function extractKeywords(jd, limit = 30) {
  const counts = new Map();
  const tokens = tokenize(jd).filter((t) => t.length > 2 && !STOPWORDS.has(t));
  tokens.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([w]) => w);
}

export function analyzeResume(text, jobDescription = "") {
  const clean = text.replace(/\r/g, "");
  const lower = clean.toLowerCase();
  const words = tokenize(clean);
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  const lines = clean.split("\n").map((l) => l.trim()).filter(Boolean);
  const bullets = lines.filter((l) => /^[•\-*▪●◦·]/.test(l) || (l.length > 30 && /^[A-Z][a-z]+ed\b|^[A-Z][a-z]+ped\b/.test(l)));

  const issues = []; // { type: 'error'|'warn'|'good', title, detail }
  const add = (type, title, detail) => issues.push({ type, title, detail });

  // ---- Contact (15) ----
  const email = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(clean);
  const phone = /(\+?\d[\d\s().-]{8,}\d)/.test(clean);
  const linkedin = /linkedin\.com/i.test(clean);
  const github = /github\.com|portfolio|behance|dribbble/i.test(clean);
  let contact = 0;
  if (email) contact += 40; else add("error", "No email address found", "Recruiters and ATS parsers need a visible email.");
  if (phone) contact += 30; else add("warn", "No phone number found", "Add a phone number near the top.");
  if (linkedin) contact += 15; else add("warn", "No LinkedIn link", "Add your LinkedIn profile URL.");
  if (github) contact += 15; else add("warn", "No GitHub or portfolio link", "Link to work that proves your skills.");

  // ---- Sections (25) ----
  const sections = detectSections(clean);
  let secScore = 0;
  const required = [["experience", 35], ["education", 25], ["skills", 25]];
  const optional = [["summary", 10], ["projects", 5]];
  required.forEach(([k, pts]) => {
    if (sections[k]) secScore += pts;
    else add("error", `Missing “${k[0].toUpperCase() + k.slice(1)}” section`, `Add a clearly labelled ${k} heading so ATS software can find it.`);
  });
  optional.forEach(([k, pts]) => {
    if (sections[k]) secScore += pts;
    else add("warn", `No ${k} section`, k === "summary" ? "A 2–3 line summary helps recruiters decide in seconds." : "Projects show initiative, especially for early-career resumes.");
  });

  // ---- Content quality (30) ----
  const verbHits = new Set();
  bullets.forEach((b) => {
    const first = b.replace(/^[•\-*▪●◦·\s]+/, "").split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "");
    if (ACTION_VERBS.includes(first)) verbHits.add(first);
  });
  const verbBullets = bullets.filter((b) => ACTION_VERBS.includes(b.replace(/^[•\-*▪●◦·\s]+/, "").split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, ""))).length;
  const verbRatio = bullets.length ? verbBullets / bullets.length : 0;

  const metricRe = /(\d+(\.\d+)?\s?(%|x|k|m|\+)|\$\s?\d|₹\s?\d|\b\d{2,}\b\s+(users|customers|clients|requests|ms|hours|days|projects|members|people))/i;
  const metricBullets = bullets.filter((b) => metricRe.test(b)).length;
  const metricRatio = bullets.length ? metricBullets / bullets.length : 0;

  const weakFound = WEAK_PHRASES.filter((p) => lower.includes(p));

  let content = 0;
  content += clamp(verbRatio * 100 / 0.7) * 0.4;
  content += clamp(metricRatio * 100 / 0.4) * 0.4;
  content += clamp(100 - weakFound.length * 25) * 0.2;

  if (bullets.length < 4) add("warn", "Few bullet points detected", "Use bullet points to describe achievements under each role or project.");
  if (verbRatio < 0.5 && bullets.length >= 4) add("warn", "Start more bullets with action verbs", `Only ${Math.round(verbRatio * 100)}% of bullets open with a strong verb like “built”, “led” or “reduced”.`);
  else if (bullets.length >= 4) add("good", "Strong action verbs", `${Math.round(verbRatio * 100)}% of your bullets open with an action verb.`);
  if (metricRatio < 0.25 && bullets.length >= 4) add("warn", "Add measurable results", "Quantify impact: percentages, revenue, users, time saved, team size.");
  else if (bullets.length >= 4) add("good", "Quantified achievements", `${metricBullets} bullet(s) include numbers.`);
  if (weakFound.length) add("warn", "Weak or clichéd phrases", `Replace: ${weakFound.map((w) => `“${w}”`).join(", ")}.`);

  // ---- Length & format (10) ----
  let length = 100;
  if (wordCount < 250) { length = 40; add("error", "Resume looks too short", `${wordCount} words. Aim for 400–800.`); }
  else if (wordCount < 400) { length = 75; add("warn", "Slightly short", `${wordCount} words. Add detail to your strongest roles.`); }
  else if (wordCount > 1000) { length = 55; add("warn", "Resume is long", `${wordCount} words. Trim to one or two pages.`); }
  else add("good", "Good length", `${wordCount} words.`);

  const firstPerson = (lower.match(/\b(i|my|me)\b/g) || []).length;
  if (firstPerson > 5) { length -= 15; add("warn", "Avoid first-person pronouns", "Write “Built X” instead of “I built X”."); }
  length = clamp(length);

  // ---- Keyword match (20) ----
  let keyword = null;
  let matched = [];
  let missing = [];
  if (jobDescription.trim().length > 30) {
    const kws = extractKeywords(jobDescription);
    const resumeSet = new Set(words);
    kws.forEach((k) => (resumeSet.has(k) || lower.includes(k) ? matched : missing).push(k));
    keyword = kws.length ? Math.round((matched.length / kws.length) * 100) : 0;
    if (keyword < 50) add("error", "Low match with the job description", `Only ${keyword}% of key terms appear in your resume.`);
    else if (keyword < 75) add("warn", "Moderate match with the job description", "Work in more of the missing keywords where they are true.");
    else add("good", "Strong keyword match", `${keyword}% of key terms found.`);
  }

  const parts = [
    { key: "contact", label: "Contact details", score: Math.round(contact), weight: 15 },
    { key: "sections", label: "Structure", score: Math.round(secScore), weight: 25 },
    { key: "content", label: "Content quality", score: Math.round(content), weight: 30 },
    { key: "length", label: "Length & tone", score: Math.round(length), weight: 10 },
  ];
  if (keyword !== null) parts.push({ key: "keywords", label: "Job match", score: keyword, weight: 20 });

  const totalWeight = parts.reduce((s, p) => s + p.weight, 0);
  const overall = Math.round(parts.reduce((s, p) => s + p.score * p.weight, 0) / totalWeight);

  const order = { error: 0, warn: 1, good: 2 };
  issues.sort((a, b) => order[a.type] - order[b.type]);

  return {
    overall, parts, issues, matched, missing, wordCount,
    stats: { bullets: bullets.length, verbBullets, metricBullets, weak: weakFound, sections },
    weakFound,
  };
}

export function verdict(score) {
  if (score >= 85) return "Ready to send";
  if (score >= 70) return "Solid, a few fixes left";
  if (score >= 50) return "Needs work";
  return "Major gaps";
}
