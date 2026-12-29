// Interview controller — starts sessions, scores answers, and returns reports.

const Interview = require("../models/Interview");
const Report = require("../models/Report");
const ai = require("../services/ai.service");
const gemini = require("../services/gemini.service");

const behavior = require("../services/behaviorAnalysis.service");
const reportGenerator = require("../services/reportGenerator.service");
const Candidate = require("../models/Candidate");
const crypto = require("crypto");

const token = require("../utils/token");

function hasAccess(user, interview) {
  if (!user || !interview) return false;
  if (interview.sessionType === "admin-created") {
    return user.role === "candidate" && user.email === interview.candidateEmail?.toLowerCase() &&
      (!interview.candidate || user.sub === String(interview.candidate));
  }
  return user.role === "guest" && user.sub === String(interview._id);
}

const redemptionAttempts = new Map();
const hashAccessCode = (value) => crypto.createHash("sha256").update(String(value).trim().toUpperCase()).digest("hex");
const createAccessCode = () => crypto.randomBytes(5).toString("hex").toUpperCase();
const encryptionKey = crypto.createHash("sha256").update(process.env.JWT_SECRET).digest();
const encryptAccessCode = (value) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", encryptionKey, iv);
  return `${iv.toString("hex")}:${Buffer.concat([cipher.update(value, "utf8"), cipher.final()]).toString("hex")}`;
};
const decryptAccessCode = (value) => {
  if (!value) return "";
  const [ivHex, encryptedHex] = value.split(":");
  try {
    const decipher = crypto.createDecipheriv("aes-256-cbc", encryptionKey, Buffer.from(ivHex, "hex"));
    return Buffer.concat([decipher.update(Buffer.from(encryptedHex, "hex")), decipher.final()]).toString("utf8");
  } catch {
    // A prior deployment may have encrypted this code under a retired secret.
    return "";
  }
};

const allowRedemption = (key) => {
  const now = Date.now();
  const recent = (redemptionAttempts.get(key) || []).filter((time) => now - time < 15 * 60 * 1000);
  if (recent.length >= 5) return false;
  recent.push(now);
  redemptionAttempts.set(key, recent);
  return true;
};

const localQuestions = (session) => {
  const skills = session.configuration?.requiredSkills?.join(", ") || "the core skills listed for this role";
  const role = session.jobRole;
  const prompts = [
    `For the ${role} role, explain the most important concepts you would apply when working with ${skills}.`,
    `Describe a practical project you would build as a ${role} and the technical decisions you would make.`,
    `What are the main failure modes in a ${role} system, and how would you diagnose them?`,
    `Compare two approaches relevant to ${role}. When would you choose each one?`,
    `How would you test, monitor, and improve a production solution for ${role}?`,
  ];
  return Array.from({ length: session.totalQuestions }, (_, index) => ({
    questionNumber: index + 1,
    question: prompts[index % prompts.length],
    difficulty: session.difficulty,
    jobRole: role,
  }));
};

exports.createAdminSession = async (req, res) => {
  try {
    const { jobRole, jobDescription = "", requiredSkills = [], experienceLevel = "mid", difficulty = "medium", numberOfQuestions = 10, durationMinutes = 30 } = req.body || {};
    if (!jobRole || !String(jobRole).trim()) return res.status(400).json({ success: false, message: "Job role is required" });
    const totalQuestions = Math.min(20, Math.max(3, Number(numberOfQuestions) || 10));
    const accessCode = createAccessCode();
    const session = new Interview({
      sessionType: "admin-created",
      createdBy: req.user.email,
      accessCodeHash: hashAccessCode(accessCode),
      accessCodeEncrypted: encryptAccessCode(accessCode),
      accessCodePreview: `${accessCode.slice(0, 4)}••••`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      jobRole: String(jobRole).trim(),
      difficulty,
      totalQuestions,
      status: "pending",
      configuration: {
        jobDescription: String(jobDescription).slice(0, 5000),
        requiredSkills: Array.isArray(requiredSkills) ? requiredSkills.slice(0, 30).map(String) : [],
        experienceLevel: String(experienceLevel),
        durationMinutes: Math.min(180, Math.max(5, Number(durationMinutes) || 30)),
      },
    });
    await session.save();
    return res.status(201).json({ success: true, data: {
      session: {
        id: session._id.toString(), jobRole: session.jobRole, difficulty, totalQuestions,
        durationMinutes: session.configuration.durationMinutes, expiresAt: session.expiresAt,
        status: session.status, accessCode,
      },
    }});
  } catch (err) {
    return res.status(500).json({ success: false, message: "Interview operation failed" });
  }
};

exports.listAdminSessions = async (req, res) => {
  try {
    const sessions = await Interview.find({ sessionType: "admin-created", createdBy: req.user.email })
      .select("jobRole difficulty totalQuestions configuration expiresAt status accessCodePreview accessCodeEncrypted candidateEmail candidateName answers createdAt")
      .sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: sessions.map((session) => {
      const { accessCodeEncrypted, answers, ...safeSession } = session;
      const scores = (answers || []).map((answer) => Number(answer.score)).filter(Number.isFinite);
      return {
      ...safeSession, id: session._id.toString(), candidateCount: session.candidateEmail ? 1 : 0,
      answerCount: answers?.length || 0,
      averageScore: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null,
      accessCode: decryptAccessCode(session.accessCodeEncrypted),
      };
    }) });
  } catch (err) { return res.status(500).json({ success: false, message: "Interview operation failed" }); }
};

exports.redeemSession = async (req, res) => {
  const code = String(req.body?.accessCode || "").trim().toUpperCase();
  const attemptKey = `${req.ip}:${req.user?.email || "anonymous"}`;
  if (!allowRedemption(attemptKey)) return res.status(429).json({ success: false, message: "Too many code attempts. Try again in 15 minutes." });
  if (!/^[A-F0-9]{10}$/.test(code)) return res.status(400).json({ success: false, message: "Enter a valid interview access code" });

  try {
    const session = await Interview.findOneAndUpdate({
      sessionType: "admin-created", accessCodeHash: hashAccessCode(code),
      status: { $ne: "completed" }, expiresAt: { $gt: new Date() },
      $or: [{ candidateEmail: null }, { candidateEmail: "" }, { candidateEmail: req.user.email }],
    }, { $set: { candidateEmail: req.user.email, candidate: req.user.sub } }, { new: true });
    if (!session || session.expiresAt < new Date() || session.status === "completed") return res.status(404).json({ success: false, message: "Interview code is invalid or expired" });
    const candidate = await Candidate.findOne({ email: req.user.email.toLowerCase() }).lean();
    if (session.candidateEmail && session.candidateEmail.toLowerCase() !== req.user.email.toLowerCase()) return res.status(403).json({ success: false, message: "This interview is assigned to another candidate" });

    if (!session.candidateName) {
      session.candidateEmail = req.user.email.toLowerCase();
      session.candidateName = candidate?.name || req.user.email;
    }
    if (!session.questions?.length) {
      const requirementContext = [session.jobRole, session.configuration?.jobDescription, session.configuration?.requiredSkills?.join(", "), session.configuration?.experienceLevel].filter(Boolean).join(". ");
      try {
        const generated = await gemini.generateInterviewQuestions(requirementContext, session.difficulty, session.totalQuestions);
        session.questions = generated.questions;
      } catch (error) {
        console.warn(`[Interview] Gemini unavailable for session ${session._id}; using role-specific fallback questions: ${error.message}`);
        session.questions = localQuestions(session);
      }
    }
    if (session.status !== "in-progress") session.status = "in-progress";
    await session.save();
    const first = session.questions[0];
    return res.json({ success: true, data: { interviewId: session._id.toString(), jobRole: session.jobRole, configuration: session.configuration, totalQuestions: session.totalQuestions, questionNumber: 1, question: first.question } });
  } catch (err) { return res.status(500).json({ success: false, message: "Unable to open interview" }); }
};

exports.getSession = async (req, res) => {
  try {
    const session = await Interview.findOne({ _id: req.params.id, sessionType: "admin-created", candidateEmail: req.user.email.toLowerCase() }).lean();
    if (!hasAccess(req.user, session) || session.expiresAt < new Date()) return res.status(404).json({ success: false, message: "Interview session is unavailable" });
    // Only the authenticated candidate may restore their own previous answers.
    return res.json({ success: true, data: {
      interviewId: session._id.toString(), jobRole: session.jobRole, configuration: session.configuration,
      candidateName: session.candidateName, difficulty: session.difficulty, updatedAt: session.updatedAt,
      totalQuestions: session.totalQuestions, questionNumber: session.answers.length + 1,
      question: session.questions[session.answers.length]?.question,
      completed: session.status === "completed",
      previousAnswers: session.answers.map(({ questionNumber, question, answer, score, technicalAccuracy, coverage, feedback }) =>
        ({ questionNumber, question, answer, score, technicalAccuracy, coverage, feedback })),
    } });
  } catch (err) { return res.status(404).json({ success: false, message: "Interview session is unavailable" }); }
};

// POST /api/interview/start
exports.start = async (req, res) => {
  try {
    const { candidateName, candidateEmail, jobRole, difficulty } = req.body || {};

    if (!jobRole) {
      return res.status(400).json({ success: false, message: "Job role is required" });
    }

    // Randomize total questions between 15-20
    const totalQuestions = Math.floor(Math.random() * 6) + 15; // 15-20

    const interview = new Interview({
      candidateName,
      candidateEmail,
      jobRole,
      difficulty: difficulty || "medium",
      status: "in-progress",
      totalQuestions,
    });

    // Generate initial 15-20 role-specific, technical questions using Gemini
    let questions = [];
    try {
      console.log(`[Interview] Generating ${totalQuestions} questions for ${jobRole} (${difficulty})`);
      const generated = await gemini.generateInterviewQuestions(jobRole, difficulty || "medium", totalQuestions);
      questions = generated?.questions || [];
      
      if (questions.length === 0) {
        throw new Error(`Gemini returned empty questions array for ${jobRole}`);
      }
      console.log(`[Interview] ✅ Generated ${questions.length} Gemini questions successfully`);
    } catch (geminiError) {
      console.error(`[Interview] ❌ GEMINI GENERATION FAILED: ${geminiError.message}`);
      return res.status(500).json({ 
        success: false, 
        message: "Question generation failed. Check the Gemini configuration and quota."
      });
    }
    
    interview.questions = questions;
    await interview.save();
    const first = questions[0] || { questionNumber: 1, question: "Tell me about your technical background." };

    return res.json({
      success: true,
      data: {
        interviewId: interview._id.toString(),
        guestToken: token.sign({ sub: String(interview._id), role: "guest" }),
        totalQuestions: totalQuestions,
        questionNumber: 1,
        question: first.question,
        audioUrl: null,
      },
    });
  } catch (err) {
    console.error(`[Interview Start Error]: ${err.message}`);
    return res.status(500).json({ success: false, message: "Interview operation failed" });
  }
};

// POST /api/interview/:id/answer
exports.submitAnswer = async (req, res) => {
  try {
    const questionNumber = Number(req.body.questionNumber);
    const textAnswer = typeof req.body.textAnswer === "string" ? req.body.textAnswer.trim() : "";
    if (!Number.isSafeInteger(questionNumber) || questionNumber < 1 || !textAnswer) {
      return res.status(400).json({ success: false, message: "A question number and answer are required." });
    }
    const behaviorSummary = behavior.summarize(req.body);

    // Retrieve interview to get stored questions, job role, and previous answers
    let interviewData = null;
    try {
      interviewData = await Interview.findById(req.params.id).lean();
    } catch (e) {
      // DB unavailable
    }

    if (!interviewData) {
      return res.status(404).json({ success: false, message: "Interview not found" });
    }

    if (!hasAccess(req.user, interviewData) || interviewData.expiresAt < new Date()) {
      return res.status(403).json({ success: false, message: "You are not authorized for this interview session" });
    }

    const currentQuestion = interviewData.questions?.[questionNumber - 1];
    if (interviewData.status !== "in-progress" || interviewData.answers.length !== questionNumber - 1 ||
        !currentQuestion?.question || currentQuestion.questionNumber !== questionNumber) {
      return res.status(409).json({ success: false, message: "This question is no longer active." });
    }

    let evaluation;
    try {
      evaluation = await gemini.evaluateAnswer(
        textAnswer, currentQuestion.question, interviewData.jobRole, interviewData.difficulty
      );
    } catch {
      return res.status(503).json({
        success: false,
        message: "Scoring is temporarily unavailable. Your answer is still here. Please retry.",
      });
    }
    evaluation.engagement = behaviorSummary.averageEngagement;
    evaluation.confidence = behaviorSummary.averageConfidence;
    evaluation.eyeContact = behaviorSummary.eyeContactPercent;
    evaluation.posture = behaviorSummary.averagePosture;
    evaluation.overallBehaviorScore = behaviorSummary.overallScore;

    // Check if interview is completed (reached total questions)
    const completed = questionNumber >= (interviewData.totalQuestions || 20);

    const push = { answers: { ...evaluation, questionNumber, question: currentQuestion.question, answer: textAnswer } };
    let nextQuestion = null;
    if (!completed) {
      nextQuestion = interviewData.questions[questionNumber];
      if (!nextQuestion) {
        nextQuestion = await gemini.generateAdaptiveQuestion(
          interviewData.jobRole, interviewData.difficulty, questionNumber + 1,
          [...interviewData.answers, push.answers]
        );
        push.questions = nextQuestion;
      }
      if (!nextQuestion?.question?.trim()) throw new Error("Next question unavailable");
      nextQuestion.questionNumber = questionNumber + 1;
    }

    // Save the answer and any new prompt together, once per position.
    const result = await Interview.updateOne(
      { _id: req.params.id, status: "in-progress", answers: { $size: questionNumber - 1 } },
      { $push: push, $set: { status: completed ? "completed" : "in-progress" } }
    );
    if (result.modifiedCount !== 1) {
      return res.status(409).json({ success: false, message: "This question is no longer active." });
    }

    return res.json({
      success: true,
      data: {
        questionNumber,
        evaluation,
        hasMoreQuestions: !completed,
        interviewCompleted: completed,
        nextQuestion: nextQuestion,
        questionsRemaining: Math.max(0, (interviewData.totalQuestions || 20) - questionNumber),
      },
    });
  } catch (err) {
    console.error(`[Answer Submit Error]: ${err.message}`);
    return res.status(500).json({ success: false, message: "Interview operation failed" });
  }
};

// GET /api/interview/:id/report
exports.getReport = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id).lean();
    if (!hasAccess(req.user, interview)) {
      return res.status(404).json({ success: false, message: "Interview unavailable" });
    }
    const report = reportGenerator.build(interview) || await Report.findOne({ interview: interview._id }).lean();
    if (!report) return res.status(404).json({ success: false, message: "No graded answers yet." });
    return res.json({ success: true, data: { report } });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Interview operation failed" });
  }
};

// GET /api/interview/:id/status
exports.getStatus = async (req, res) => {
  const interview = await Interview.findById(req.params.id).lean().catch(() => null);
  if (!hasAccess(req.user, interview)) return res.status(404).json({ success: false, message: "Interview unavailable" });
  return res.json({ success: true, data: { status: interview.status } });
};

// GET /api/interview/candidate/:candidateId/reports
exports.listReports = async (req, res) => {
  try {
    let reports = [];
    try {
      reports = await Report.find({ candidate: req.params.candidateId }).lean();
    } catch (e) {
      /* DB unavailable */
    }
    return res.json({ success: true, data: reports });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Interview operation failed" });
  }
};

// GET /api/interview/report/:id
exports.getReportById = async (req, res) => {
  const report = await Report.findOne({ _id: req.params.id, candidate: req.user.sub }).lean().catch(() => null);
  if (!report) return res.status(404).json({ success: false, message: "Report unavailable" });
  return res.json({ success: true, data: { report } });
};
