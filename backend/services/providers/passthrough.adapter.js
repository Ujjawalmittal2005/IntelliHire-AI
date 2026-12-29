// Passthrough adapter — the default when no live provider is registered.
// Returns null so callers fall back to their local cache/bank.

module.exports = {
  name: "passthrough",
  async generateQuestions() {
    return null;
  },
  async evaluate() {
    return null;
  },
  async synthesize() {
    return null;
  },
  async transcribe() {
    return "";
  },
};
