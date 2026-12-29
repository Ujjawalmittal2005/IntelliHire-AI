// Role recommendations and candidate/job fit scoring.

const CATALOG = [
  { id: "job-1", title: "Frontend Engineer", company: "Acme Corp", requiredSkills: ["javascript", "react", "css"] },
  { id: "job-2", title: "Full-Stack Developer", company: "Globex", requiredSkills: ["javascript", "node", "sql"] },
  { id: "job-3", title: "Data Analyst", company: "Initech", requiredSkills: ["python", "sql", "data analysis"] },
  { id: "job-4", title: "Cloud Engineer", company: "Umbrella", requiredSkills: ["aws", "docker", "kubernetes"] },
];

const overlap = (a = [], b = []) => a.filter((s) => b.includes(s));

module.exports = {
  recommend: (skills = []) => {
    const normalizedSkills = skills.map((skill) => String(skill).toLowerCase());
    return CATALOG.map((job) => {
      const matchedSkills = job.requiredSkills.filter((skill) => normalizedSkills.includes(skill));
      return {
        ...job,
        matchedSkills,
        matchScore: Math.round((matchedSkills.length / job.requiredSkills.length) * 100),
      };
    }).sort((x, y) => y.matchScore - x.matchScore);
  },

  matchScore: (candidateSkills = [], requiredSkills = []) => {
    const matched = overlap(candidateSkills, requiredSkills);
    const missing = requiredSkills.filter((s) => !candidateSkills.includes(s));
    const score = requiredSkills.length
      ? Math.round((matched.length / requiredSkills.length) * 100)
      : 80;
    return { score, matchedSkills: matched, missingSkills: missing };
  },

  generateDescription: (title = "the role") =>
    `We are hiring a ${title}. You will build and ship features, collaborate ` +
    `across the team, and help raise the quality bar of our product.`,
};
