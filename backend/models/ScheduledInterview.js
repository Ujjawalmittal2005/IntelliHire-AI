const mongoose = require("mongoose");

const scheduledInterviewSchema = new mongoose.Schema(
  {
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate" },
    candidateEmail: String,
    jobRole: String,
    date: { type: String },
    time: { type: String },
    meetingLink: String,
    status: {
      type: String,
      enum: ["scheduled", "rescheduled", "completed", "cancelled"],
      default: "scheduled",
    },
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.ScheduledInterview ||
  mongoose.model("ScheduledInterview", scheduledInterviewSchema);
