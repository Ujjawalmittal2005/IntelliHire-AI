// Jobs controller — recommendations, fit scoring, descriptions.

const Job = require("../models/Job");
const jobMatch = require("../services/jobMatch.service");

// GET /api/jobs/recommendations
exports.recommendations = async (req, res) => {
  try {
    let catalog = [];
    try {
      catalog = await Job.find({ active: true }).lean();
    } catch (e) {
      /* DB unavailable */
    }
    const skills = (req.query.skills || "").split(",").filter(Boolean);
    const data = catalog.length ? catalog : jobMatch.recommend(skills);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/jobs/recommendations/:candidateId
exports.recommendForCandidate = async (req, res) => {
  const skills = (req.body && req.body.skills) || [];
  return res.json({ success: true, data: jobMatch.recommend(skills) });
};

// POST /api/jobs/match-score
exports.matchScore = async (req, res) => {
  const { candidateSkills = [], requiredSkills = [] } = req.body || {};
  return res.json({ success: true, data: jobMatch.matchScore(candidateSkills, requiredSkills) });
};

// POST /api/jobs/generate-description
exports.generateDescription = async (req, res) => {
  const title = (req.body && req.body.title) || "the role";
  return res.json({ success: true, data: { description: jobMatch.generateDescription(title) } });
};
