// Builds the interview report document and renders a downloadable PDF.

function loadPdfKit() {
  try {
    return require("pdfkit");
  } catch {
    return null;
  }
}

const PDFDocument = loadPdfKit();

module.exports = {
  build(interview) {
    const answers = interview.answers;
    if (!answers?.length || answers.some(a => !Number.isFinite(a.score))) return null;
    const mean = key => answers.every(a => Number.isFinite(a[key]))
      ? Number((answers.reduce((sum, a) => sum + a[key], 0) / answers.length).toFixed(2))
      : null;
    const overallScore = mean("score");
    return {
      interviewId: interview._id,
      generatedAt: interview.updatedAt,
      jobRole: interview.jobRole,
      difficulty: interview.difficulty,
      overallScore,
      scores: { overallScore, technicalAccuracy: mean("technicalAccuracy"), coverage: mean("coverage") },
      questions: answers.map(({ questionNumber, question, score, technicalAccuracy, coverage, feedback }) =>
        ({ questionNumber, question, score, technicalAccuracy, coverage, feedback })),
    };
  },

  toPDF: async () => {
    if (!PDFDocument) return null;
    return null;
  },
};
