// Interview question generation and answer scoring.
//
// Resolves the configured provider through the adapter registry and falls back
// to the local question bank when no live provider is active.

const registry = require("./providers/registry");
const features = require("../config/features");
const ai = require("./ai.service");
const secrets = require("../config/secrets");

const PROVIDER = process.env.PROVIDER || "gemini";

function sdkAvailable() {
  try {
    require.resolve("@google/generative-ai");
    return true;
  } catch {
    return false;
  }
}

function status() {
  const { apiKey, model } = secrets.gemini();
  const libInstalled = sdkAvailable();
  const configured = Boolean(apiKey && libInstalled);

  if (!libInstalled) {
    return {
      provider: PROVIDER,
      model: model || "gemini-2.0-flash",
      status: "not-configured",
      healthy: false,
      configured: false,
      message: "Gemini SDK is not installed in the backend.",
    };
  }

  if (!apiKey) {
    return {
      provider: PROVIDER,
      model: model || "gemini-2.0-flash",
      status: "not-configured",
      healthy: false,
      configured: false,
      message: "Gemini API key is missing. Add VAULT__gemini__apiKey to enable live AI responses.",
    };
  }

  const runtimeEnabled = features.enabled("aiQuestionGeneration") && features.enabled("aiAnswerScoring");
  if (!runtimeEnabled) {
    return {
      provider: PROVIDER,
      model: model || "gemini-2.0-flash",
      status: "local-fallback",
      healthy: false,
      configured: true,
      message: "Gemini is configured, but local runtime fallback is active so the app is using cached responses.",
    };
  }

  try {
    const adapter = registry.resolve(PROVIDER);
    const providerReady = Boolean(adapter && typeof adapter.generateQuestions === "function");
    return {
      provider: PROVIDER,
      model: model || "gemini-2.0-flash",
      status: providerReady ? "working" : "error",
      healthy: providerReady,
      configured: true,
      message: providerReady
        ? "Gemini API is working correctly."
        : "Gemini provider was not initialized correctly.",
    };
  } catch (error) {
    return {
      provider: PROVIDER,
      model: model || "gemini-2.0-flash",
      status: "error",
      healthy: false,
      configured: true,
      message: `Gemini initialization error: ${error.message}`,
    };
  }
}

module.exports = {
  status,

  async generateInterviewQuestions(jobRole = "the role", difficulty = "medium", count = 5) {
    if (!features.enabled("aiQuestionGeneration")) {
      throw new Error("AI question generation feature is disabled. Check INTEGRATIONS_ENABLED and feature manifest.");
    }
    try {
      const out = await registry.resolve(PROVIDER).generateQuestions(jobRole, difficulty, count);
      if (!out || !Array.isArray(out.questions)) {
        throw new Error("Provider returned invalid response: missing questions array");
      }
      if (out.questions.length === 0) {
        throw new Error(`Provider returned 0 questions for ${jobRole} (${difficulty})`);
      }
      return out;
    } catch (e) {
      throw new Error(`Gemini question generation failed: ${e.message}`);
    }
  },

  async evaluateAnswer(answer = "", question = "", jobRole = "", difficulty = "medium") {
    if (!features.enabled("aiAnswerScoring")) {
      throw new Error("AI answer scoring feature is disabled.");
    }
    try {
      const out = await registry.resolve(PROVIDER).evaluate(question, answer, jobRole, difficulty);
      if (
        !out ||
        !Number.isInteger(out.score) || out.score < 0 || out.score > 100 ||
        !["answerAccuracy", "technicalAccuracy", "coverage"]
          .every((field) => Number.isFinite(out[field]) && out[field] >= 0 && out[field] <= 100)
      ) {
        throw new Error("Provider returned an incomplete or invalid evaluation");
      }
      return out;
    } catch (e) {
      throw new Error(`Gemini answer evaluation failed: ${e.message}`);
    }
  },

  async generateAdaptiveQuestion(jobRole = "the role", difficulty = "medium", questionNumber = 1, previousAnswers = []) {
    if (!features.enabled("aiQuestionGeneration")) {
      throw new Error("AI question generation feature is disabled.");
    }
    try {
      const out = await registry.resolve(PROVIDER).generateAdaptiveQuestion(jobRole, difficulty, questionNumber, previousAnswers);
      if (!out || typeof out.question !== "string") {
        throw new Error("Provider returned invalid question: missing question string");
      }
      return out;
    } catch (e) {
      throw new Error(`Gemini adaptive question generation failed: ${e.message}`);
    }
  },

  async generateReportSummary(interviewId) {
    return "Interview completed. Please review detailed scores and feedback above.";
  },
};
