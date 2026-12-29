const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String },
    jobRole: { type: String },
    experience: { type: Number, default: 0 },
    skills: [{ type: String }],
    education: {
      degree: String,
      institution: String,
      year: Number,
    },
    resume: { type: String },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "shortlisted", "rejected"],
      default: "pending",
    },
    passwordHash: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Candidate || mongoose.model("Candidate", candidateSchema);
