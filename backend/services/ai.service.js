// Utility helpers for interview flow.
// ALL questions must be Gemini-generated. No hardcoded questions.

// Fallback evaluation if Gemini fails (basic length-based scoring)
const fallbackEvaluate = (answer = "") => {
  const len = String(answer).trim().length;
  const base = len > 400 ? 82 : len > 150 ? 75 : 68;
  return {
    score: base,
    technicalAccuracy: Math.round(base / 10),
    communicationClarity: Math.round((base + 5) / 10),
    depthOfKnowledge: Math.round(base / 10),
    feedback: "Fallback evaluation - Gemini unavailable",
  };
};

module.exports = {
  fallbackEvaluate,
};
