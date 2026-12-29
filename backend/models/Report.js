const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    interview: { type: mongoose.Schema.Types.ObjectId, ref: "Interview" },
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate" },
    jobRole: String,
    overallScore: Number,
    scores: {
      technicalAccuracy: Number,
      communicationClarity: Number,
      overallScore: Number,
    },
    strengths: [String],
    improvements: [String],
    feedback: String,
    recommendation: {
      type: String,
      enum: ["strong-hire", "hire", "maybe", "no-hire"],
      default: "maybe",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Report || mongoose.model("Report", reportSchema);
