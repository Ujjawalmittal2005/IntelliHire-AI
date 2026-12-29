// Candidate controller — profiles, auth, résumé intake.

const Candidate = require("../models/Candidate");
const resumeParser = require("../services/resumeParser.service");
const jobMatch = require("../services/jobMatch.service");
const token = require("../utils/token");

const publicView = (c = {}) => ({
  _id: c._id ? c._id.toString() : undefined,
  name: c.name,
  email: c.email,
  jobRole: c.jobRole,
  experience: c.experience || 0,
  skills: c.skills || [],
  status: c.status || "pending",
});

// GET /api/candidate/:email
exports.getByEmail = async (req, res) => {
  try {
    let candidate = null;
    try {
      candidate = await Candidate.findOne({ email: req.params.email }).lean();
    } catch (e) {
      /* DB unavailable */
    }
    if (!candidate) {
      candidate = { email: req.params.email, name: "", jobRole: "", status: "pending" };
    }
    return res.json({ success: true, data: { candidate: publicView(candidate) } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/candidate/:candidateId/interviews
exports.getInterviews = async (req, res) => {
  return res.json({ success: true, data: { interviews: [] } });
};

// POST /api/candidate/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const candidate = new Candidate({
      name,
      email: email.toLowerCase(),
      passwordHash: password ? token.hash(password) : undefined,
    });
    try {
      await candidate.save();
    } catch (e) {
      /* DB unavailable */
    }
    return res.json({
      success: true,
      data: { candidate: publicView(candidate), token: token.sign({ email: candidate.email }) },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/candidate/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    let candidate = null;
    try {
      candidate = await Candidate.findOne({ email: email.toLowerCase() });
    } catch (e) {
      /* DB unavailable */
    }

    if (!candidate) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Verify password
    const passwordMatch = token.comparePassword(password, candidate.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    return res.json({
      success: true,
      message: "Login successful",
      data: {
        candidate: publicView(candidate),
        token: token.sign({ email: candidate.email }),
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/candidate/profile
exports.updateProfile = async (req, res) => {
  try {
    const update = req.body || {};
    try {
      await Candidate.updateOne({ email: update.email }, { $set: update });
    } catch (e) {
      /* DB unavailable */
    }
    return res.json({ success: true, data: { candidate: publicView(update) } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/candidate/resume
exports.uploadResume = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "Please upload a PDF or DOCX resume" });
  }

  const parsed = await resumeParser.parseResume(req.file.buffer, req.file.mimetype);
  return res.json({
    success: true,
    data: {
      profile: parsed,
      jobs: jobMatch.recommend(parsed.skills),
      filename: req.file.originalname,
    },
  });
};
