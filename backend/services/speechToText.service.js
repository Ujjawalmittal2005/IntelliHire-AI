// Speech-to-text service.
// Uses browser-based Web Speech API for speech recognition.

module.exports = {
  transcribe: (filePath) => {
    throw new Error("Server-side speech-to-text is not implemented. Use browser Web Speech API instead.");
  },
};
