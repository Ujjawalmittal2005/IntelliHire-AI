const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema(
  {
    questionNumber: Number,
    question: String,
    answer: String,
    audioUrl: String,
    score: Number,
    answerAccuracy: Number,
    technicalAccuracy: Number,
    communicationClarity: Number,
    depthOfKnowledge: Number,
    coverage: Number,
    feedback: String,
    engagement: Number,
    confidence: Number,
    eyeContact: Number,
    posture: Number,
    overallBehaviorScore: Number,
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    questionNumber: Number,
    question: String,
    difficulty: String,
    jobRole: String,
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    sessionType: { type: String, enum: ["legacy", "admin-created"], default: "legacy" },
    createdBy: { type: String },
    accessCodeHash: { type: String, index: true },
    accessCodeEncrypted: { type: String },
    accessCodePreview: { type: String },
    expiresAt: { type: Date },
    configuration: {
      jobDescription: String,
      requiredSkills: [String],
      experienceLevel: String,
      durationMinutes: Number,
    },
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate" },
    candidateName: String,
    candidateEmail: String,
    jobRole: String,
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },
    totalQuestions: { type: Number, default: 0 }, // Will be 15-20 questions
    questions: [questionSchema],
    answers: [answerSchema],
    behavior: {
      engagement: Number,
      confidence: Number,
      eyeContact: Number,
      posture: Number,
    },
    scores: {
      technicalAccuracy: Number,
      communicationClarity: Number,
      depthOfKnowledge: Number,
      overallScore: Number,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Interview || mongoose.model("Interview", interviewSchema);
