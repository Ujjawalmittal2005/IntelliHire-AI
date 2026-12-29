// Prompt sizing helpers — estimate token counts and trim prompts to a budget.

module.exports = {
  estimateTokens: (text = "") =>
    text.trim() ? Math.ceil(text.trim().split(/\s+/).length * 1.3) : 0,

  truncate: (text = "", maxTokens = 2048) => {
    const words = text.trim().split(/\s+/);
    const maxWords = Math.floor(maxTokens / 1.3);
    return words.length <= maxWords ? text : words.slice(0, maxWords).join(" ");
  },
};
