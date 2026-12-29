// Abstracts where uploaded résumés and answer audio are persisted.

const path = require("path");

const RESUME_DIR = process.env.RESUME_DIR || "/uploads/resumes";
const AUDIO_DIR = process.env.AUDIO_DIR || "/uploads/audio";

module.exports = {
  saveResume: (filename = "resume.pdf") => ({
    path: path.posix.join(RESUME_DIR, path.basename(filename)),
  }),

  saveAudio: (filename = "answer.wav") => ({
    path: path.posix.join(AUDIO_DIR, path.basename(filename)),
  }),

  getUrl: (relPath = "") => relPath,
};
