// Text-to-speech service.
// Uses browser-based Web Speech Synthesis API for text-to-speech.

module.exports = {
  synthesize: (text, voice) => {
    throw new Error("Server-side text-to-speech is not implemented. Use browser Web Speech Synthesis API instead.");
  },
  voices: () => {
    throw new Error("Server-side voices list is not available. Use browser Web Speech Synthesis API instead.");
  },
};
