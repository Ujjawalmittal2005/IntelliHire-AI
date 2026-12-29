// Anthropic Claude adapter (alternate LLM provider).

const registry = require("./registry");

function loadSDK() {
  try {
    return require("@anthropic-ai/sdk");
  } catch {
    return null;
  }
}

const Anthropic = loadSDK();

class AnthropicAdapter {
  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY || "";
    this.client = apiKey && Anthropic ? new Anthropic({ apiKey }) : null;
    this.model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";
  }

  async generateQuestions(jobRole = "the role", difficulty = "medium", count = 5) {
    const res = await this.client.messages.create({
      model: this.model,
      max_tokens: 1024,
      messages: [{ role: "user", content: `Generate ${count} ${difficulty} interview questions for a ${jobRole}. Return JSON.` }],
    });
    return JSON.parse(res.content[0].text);
  }

  async evaluate(question = "", answer = "") {
    const res = await this.client.messages.create({
      model: this.model,
      max_tokens: 512,
      messages: [{ role: "user", content: `Score 0-100 as JSON.\nQ:${question}\nA:${answer}` }],
    });
    return JSON.parse(res.content[0].text);
  }
}

registry.register("anthropic", new AnthropicAdapter());

module.exports = AnthropicAdapter;
