// Dashboard analytics — aggregates and trends over interviews and candidates.

const gemini = require("./gemini.service");

const recentInterviews = [
  {
    candidateName: "Aisha Rahman",
    jobRole: "Frontend Engineer",
    startedAt: "2026-09-10T10:15:00.000Z",
    difficulty: "medium",
    status: "completed",
    score: 91,
  },
  {
    candidateName: "Daniel Lee",
    jobRole: "Full Stack Engineer",
    startedAt: "2026-09-10T09:40:00.000Z",
    difficulty: "hard",
    status: "completed",
    score: 86,
  },
  {
    candidateName: "Priya Nair",
    jobRole: "Product Analyst",
    startedAt: "2026-09-10T09:10:00.000Z",
    difficulty: "easy",
    status: "pending",
    score: null,
  },
  {
    candidateName: "Marcus Chen",
    jobRole: "Data Engineer",
    startedAt: "2026-09-09T18:45:00.000Z",
    difficulty: "hard",
    status: "completed",
    score: 78,
  },
  {
    candidateName: "Sara Gomez",
    jobRole: "QA Engineer",
    startedAt: "2026-09-09T15:30:00.000Z",
    difficulty: "medium",
    status: "shortlisted",
    score: 88,
  },
];

module.exports = {
  overview: () => {
    const totalCandidates = 7;
    const completedInterviews = recentInterviews.filter((item) => item.status === "completed").length;
    const pendingInterviews = recentInterviews.filter((item) => item.status === "pending").length;
    const shortlisted = recentInterviews.filter((item) => item.status === "shortlisted").length;
    const flagged = 1;
    const averageScore = Math.round(
      recentInterviews.filter((item) => typeof item.score === "number").reduce((sum, item) => sum + item.score, 0) /
        Math.max(1, recentInterviews.filter((item) => typeof item.score === "number").length)
    );

    return {
      totalCandidates,
      totalInterviews: recentInterviews.length,
      pendingInterviews,
      completedInterviews,
      shortlisted,
      flagged,
      averageScore,
      recentInterviews,
      gemini: gemini.status(),
      generatedAt: new Date().toISOString(),
    };
  },

  performanceTrends: () => {
    const completed = recentInterviews.filter((item) => typeof item.score === "number");
    return {
      labels: completed.map((item) => new Date(item.startedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })).reverse(),
      scores: completed.map((item) => item.score).reverse(),
    };
  },

  jobRoleComparison: () => {
    const roles = new Map();
    recentInterviews.forEach((item) => {
      if (typeof item.score !== "number") return;
      const current = roles.get(item.jobRole) || { role: item.jobRole, scores: [], candidates: 0 };
      current.scores.push(item.score);
      current.candidates += 1;
      roles.set(item.jobRole, current);
    });
    return [...roles.values()].map((item) => ({
      role: item.role,
      candidates: item.candidates,
      averageScore: Math.round(item.scores.reduce((sum, score) => sum + score, 0) / item.scores.length),
    })).sort((a, b) => b.averageScore - a.averageScore);
  },

  conversionRate: () => {
    const shortlisted = recentInterviews.filter((item) => item.status === "shortlisted").length;
    return {
      rate: Math.round((shortlisted / Math.max(1, recentInterviews.length)) * 100),
      shortlisted,
      total: recentInterviews.length,
    };
  },

  candidateAnalytics: () => ({
    interviews: recentInterviews.length,
    averageScore: 86,
    trend: recentInterviews.filter((item) => typeof item.score === "number").map((item) => ({
      candidate: item.candidateName,
      score: item.score,
    })),
  }),
};
