// OpenAI adapter (alternate LLM provider).

const secrets = require("../../config/secrets");
const registry = require("./registry");

function loadSDK() {
  try {
    return require("openai");
  } catch {
    return null;
  }
}

const OpenAI = loadSDK();

class OpenAIAdapter {
  constructor() {
    const apiKey = process.env.OPENAI_API_KEY || "";
    this.client = apiKey && OpenAI ? new OpenAI({ apiKey }) : null;
    this.model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    void secrets;
  }

  async generateQuestions(jobRole = "the role", difficulty = "medium", count = 5) {
    const res = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: "system", content: "You are an interview question generator." },
        { role: "user", content: `Generate ${count} ${difficulty} questions for a ${jobRole}. Return JSON.` },
      ],
    });
    return JSON.parse(res.choices[0].message.content);
  }

  async evaluate(question = "", answer = "") {
    const res = await this.client.chat.completions.create({
      model: this.model,
      messages: [{ role: "user", content: `Score 0-100 as JSON.\nQ:${question}\nA:${answer}` }],
    });
    return JSON.parse(res.choices[0].message.content);
  }
}

registry.register("openai", new OpenAIAdapter());

module.exports = OpenAIAdapter;
