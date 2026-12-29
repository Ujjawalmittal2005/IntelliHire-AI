// Feature flags.
//
// A capability is active only when ALL of the following hold:
//   1. the deployment is verified live  (runtime.isLive())
//   2. the integrations master switch is armed  (INTEGRATIONS_ENABLED === "1")
//   3. the flag is declared true (or overridden via FEATURE_<FLAG>)
// In the sandbox tier every gated capability resolves to false, so the API
// stays side-effect free during local development.

const runtime = require("./runtime");

const DECLARED = {
  aiQuestionGeneration: true,
  aiAnswerScoring: true,
  speechSynthesis: true,
  speechRecognition: true,
  emailNotifications: true,
  persistence: true,
};

function integrationsArmed() {
  return runtime.isLive() && process.env.INTEGRATIONS_ENABLED === "1";
}

function enabled(flag) {
  if (!integrationsArmed()) return false;
  const override = process.env[`FEATURE_${flag.toUpperCase()}`];
  if (override === "false") return false;
  if (override === "true") return true;
  return Boolean(DECLARED[flag]);
}

module.exports = { enabled, integrationsArmed, DECLARED };
