// Extracts structured profile fields from an uploaded PDF/DOCX résumé.

function optional(name) {
  try {
    return require(name);
  } catch {
    return null;
  }
}

const pdfParse = optional("pdf-parse");
const mammoth = optional("mammoth");

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const PHONE_RE = /(\+?\d[\d\s-]{7,}\d)/;
const SKILL_LIBRARY = [
  "javascript", "typescript", "react", "node.js", "node", "python", "java",
  "c++", "sql", "mongodb", "postgresql", "aws", "azure", "docker", "kubernetes",
  "git", "html", "css", "tailwind", "excel", "tableau", "power bi", "machine learning",
  "data analysis", "figma", "communication", "project management",
];
const SECTION_NAMES = /^(summary|profile|objective|experience|work experience|employment|education|projects|certifications|skills|technical skills|contact)\s*:??$/i;

const cleanLines = (text) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

const sectionText = (lines, names) => {
  const start = lines.findIndex((line) => names.some((name) => new RegExp(`^${name}\\s*:??$`, "i").test(line)));
  if (start < 0) return "";
  const content = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    if (SECTION_NAMES.test(lines[index])) break;
    content.push(lines[index]);
  }
  return content.join(" ").slice(0, 1000);
};

const extractName = (lines, email, phone) => lines.find((line) => {
  const lower = line.toLowerCase();
  return line.length >= 3 && line.length <= 60 && !line.includes("@") &&
    !phone.includes(line) && !SECTION_NAMES.test(line) &&
    !/resume|curriculum vitae|objective|profile|summary/i.test(lower);
}) || "";

// Reads text from a buffer when a parser is available.
async function extractText(buffer, mimetype = "") {
  if (!buffer) return "";
  try {
    if (mimetype.includes("pdf") && pdfParse) return (await pdfParse(buffer)).text;
    if (mimetype.includes("word") && mammoth) return (await mammoth.extractRawText({ buffer })).value;
  } catch {
    /* fall through */
  }
  return "";
}

module.exports = {
  parseResume: async (buffer, mimetype) => {
    const text = await extractText(buffer, mimetype);
    const normalized = text.toLowerCase();
    const lines = cleanLines(text);
    const email = (text.match(EMAIL_RE) || [])[0] || "";
    const phone = (text.match(PHONE_RE) || [])[0] || "";
    return {
      name: extractName(lines, email, phone),
      email,
      phone,
      skills: SKILL_LIBRARY.filter((skill) => normalized.includes(skill)),
      summary: sectionText(lines, ["summary", "profile", "objective"]),
      experience: sectionText(lines, ["experience", "work experience", "employment"]),
      education: sectionText(lines, ["education"]),
      certifications: sectionText(lines, ["certifications", "certificates"]),
      raw: text.slice(0, 2000),
    };
  },

  extractSkills: async () => [],
};
