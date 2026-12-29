const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    jobRole: String,
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    category: {
      type: String,
      enum: ["technical", "behavioral", "situational", "general"],
      default: "general",
    },
    tags: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.models.Question || mongoose.model("Question", questionSchema);
