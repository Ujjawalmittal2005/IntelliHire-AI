/** @jest-environment node */
import { buildReportPdf, summarize } from "./interviewReport";

test("PDF contains total percentage, all answers, final review and page numbers", () => {
  const questions = [0, 56, 100].map((score, index) => ({
    questionNumber: index + 1, score, technicalAccuracy: 72, coverage: 63,
    question: "Prompt " + (index + 1), answer: "Answer " + (index + 1),
    feedback: "Review " + (index + 1) + "\n" + "Long feedback. ".repeat(320),
  }));
  expect(summarize(questions)).toMatchObject({ earned: 156, possible: 300, percentage: 52 });
  const doc = buildReportPdf({ questions, candidateName: "Test Candidate", jobRole: "Engineer" });
  const pdf = doc.output();
  expect(pdf.startsWith("%PDF")).toBe(true);
  expect(doc.getNumberOfPages()).toBeGreaterThan(3);
  for (const text of ["52%", "156 / 300", "Test Candidate", "Engineer", "72%", "63%"]) {
    expect(pdf).toContain(text);
  }
  for (const q of questions) {
    for (const text of [q.question, q.answer, "Review " + q.questionNumber, q.score + "/100"]) {
      expect(pdf).toContain(text);
    }
  }
  expect(pdf.match(/Private candidate report/g)).toHaveLength(doc.getNumberOfPages());
});
