const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/database");

// AI Interview Bot — API server.
dotenv.config();

const app = express();

// Connect to MongoDB (optional — the server runs without it)
connectDB();

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:3002",
      process.env.FRONTEND_URL?.trim().replace(/\/+$/, ""),
    ].filter(Boolean),
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/candidate", require("./routes/candidate.routes"));
app.use("/api/interview", require("./routes/interview.routes"));
app.use("/api/scheduling", require("./routes/scheduling.routes"));
app.use("/api/jobs", require("./routes/jobs.routes"));
app.use("/api/insights", require("./routes/insights.routes"));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Interview Bot API is running",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

const banner = require("./utils/banner");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔗 API URL: http://localhost:${PORT}`);
  banner(PORT);
});

module.exports = app;
