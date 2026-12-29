import { jsPDF } from "jspdf";

export function summarize(questions) {
  if (!questions?.length || questions.some(q => !Number.isFinite(q.score))) {
    throw new Error("Missing question marks");
  }
  const earned = questions.reduce((sum, q) => sum + q.score, 0);
  const possible = questions.length * 100;
  const average = key => questions.every(q => Number.isFinite(q[key]))
    ? Number((questions.reduce((sum, q) => sum + q[key], 0) / questions.length).toFixed(2))
    : null;
  return { earned, possible, percentage: average("score"), accuracy: average("technicalAccuracy"), coverage: average("coverage") };
}

const percent = n => Number.isFinite(n) ? n + "%" : "N/A";

export function buildReportPdf({ candidateName, jobRole, difficulty, generatedAt, questions }) {
  const stats = summarize(questions);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const ink = "#142B45", muted = "#475E78", teal = "#006D68", pale = "#EAF5F3";
  const date = new Date(generatedAt || Date.now()).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });
  doc.setProperties({ title: "Interview performance report" });
  let y = 0;
  const style = (size, color, bold) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color);
  };
  const label = (text, x, top, size = 10, color = ink, bold = false, align = "left") => {
    style(size, color, bold);
    doc.text(String(text), x, top, { align });
  };
  const block = (x, top, width, height, color) => {
    doc.setFillColor(color);
    doc.rect(x, top, width, height, "F");
  };
  const page = title => {
    if (y) doc.addPage();
    block(0, 0, 210, 22, ink);
    block(0, 22, 210, 1, "#22B4A3");
    label("IntelliHire-AI   /   " + title, 16, 14, 10, "#FFFFFF", true);
    label(date, 194, 14, 10, "#FFFFFF", false, "right");
    y = 35;
  };
  let section = "OVERVIEW";
  const space = height => {
    if (y + height > 277) page(section + "   /   CONTINUED");
  };
  const paragraph = (value, size = 10, bold = false, color = ink) => {
    const text = String(value).replace(/\r/g, "").replace(/\t/g, "    ");
    const step = size * 0.51;
    // Browser fonts preserve scripts such as Hindi that PDF Helvetica cannot encode.
    if (/[\u0100-\uffff]/.test(text) && typeof document !== "undefined") {
      const canvas = document.createElement("canvas");
      canvas.width = 1416;
      canvas.height = Math.ceil(step * 8);
      const ctx = canvas.getContext("2d");
      ctx.font = (bold ? "bold " : "") + (size * 8 * 25.4 / 72) + "px sans-serif";
      const draw = line => {
        space(step);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = color;
        ctx.fillText(line, 0, canvas.height * 0.73, canvas.width);
        doc.addImage(canvas, "PNG", 16, y - step * 0.73, 177, step);
        y += step;
      };
      for (const row of text.split("\n")) {
        let line = "";
        for (const word of row.split(/(\s+)/)) {
          if (line && ctx.measureText(line + word).width > canvas.width) {
            draw(line);
            line = "";
          }
          line += word;
        }
        draw(line);
      }
      y += 2;
      return;
    }
    style(size, color, bold);
    const lines = doc.splitTextToSize(text, 177);
    for (const line of lines) {
      space(step);
      label(line, 16, y, size, color, bold);
      y += step;
    }
    y += 2;
  };
  const heading = title => {
    space(17);
    label(title, 16, y, 10, teal, true);
    y += 7;
  };
  page(section);
  label("Interview performance report", 16, y, 21, ink, true);
  y += 11;
  paragraph([candidateName, jobRole, difficulty].filter(Boolean).join("   /   ") || "Interview assessment", 11, true, muted);
  y += 3;
  space(46);
  block(16, y, 178, 32, pale);
  [
    ["TOTAL PERCENTAGE", percent(stats.percentage)],
    ["MARKS EARNED", stats.earned + " / " + stats.possible],
    ["QUESTIONS GRADED", questions.length],
  ].forEach(([title, value], i) => {
    label(title, 22 + i * 60, y + 9, 8, teal, true);
    label(value, 22 + i * 60, y + 23, 18, ink, true);
  });
  y += 43;
  paragraph("Each question carries 100 marks. The percentage is total marks earned divided by total possible marks, multiplied by 100.", 10, false, muted);
  const ranked = [...questions].sort((a, b) => b.score - a.score);
  const best = ranked[0], lowest = ranked[ranked.length - 1];
  if (best.score !== lowest.score) {
    paragraph(`Highest mark: Q${best.questionNumber} (${best.score}/100)     |     Lowest mark: Q${lowest.questionNumber} (${lowest.score}/100)`, 11, true);
    if (lowest.feedback) {
      heading("REVIEW FIRST   /   Q" + lowest.questionNumber);
      paragraph(lowest.feedback.split("\n")[0]);
    }
  }
  paragraph(`Average claim accuracy: ${percent(stats.accuracy)}     |     Average coverage: ${percent(stats.coverage)}`, 10, true, muted);
  y += 3;
  section = "QUESTION SCORES";
  const tableHeader = () => {
    block(16, y - 6, 178, 10, ink);
    ["Question", "Marks", "Accuracy", "Coverage"].forEach((name, i) =>
      label(name, [20, 62, 130, 166][i], y, 9, "#FFFFFF", true));
    y += 10;
  };
  space(21);
  tableHeader();
  questions.forEach((q, i) => {
    if (y + 5 > 277) { page(section); tableHeader(); }
    if (i % 2 === 0) block(16, y - 6, 178, 9, "#F2F6FA");
    label("Q" + q.questionNumber, 20, y, 10, ink, true);
    label(q.score + "/100", 62, y);
    block(84, y - 3, 36, 2.5, "#D7E3E8");
    block(84, y - 3, 36 * q.score / 100, 2.5, teal);
    label(percent(q.technicalAccuracy), 130, y);
    label(percent(q.coverage), 166, y);
    y += 9;
  });

  questions.forEach((q, i) => {
    section = "QUESTION " + q.questionNumber;
    if (i === 0 || y > 190) page(section + "   /   DETAILED REVIEW");
    else { block(16, y, 178, 0.5, "#D7E3E8"); y += 10; }
    heading(`Q${q.questionNumber}    /    ${q.score} OUT OF 100`);
    paragraph(q.question, 13, true);
    paragraph(`Claim accuracy: ${percent(q.technicalAccuracy)}     |     Coverage: ${percent(q.coverage)}`, 10, true, muted);
    if (q.answer) {
      heading("YOUR ANSWER");
      paragraph(q.answer);
    }
    heading("GEMINI REVIEW");
    for (const line of (q.feedback || "Review unavailable.").split("\n")) {
      paragraph(line);
    }
    y += 6;
  });
  const count = doc.getNumberOfPages();
  for (let i = 1; i <= count; i++) {
    doc.setPage(i);
    block(16, 282, 178, 0.3, "#D7E3E8");
    label("Private candidate report", 16, 289, 9, muted);
    label(i + " / " + count, 194, 289, 9, muted, false, "right");
  }
  return doc;
}

export function downloadReport(report) {
  const name = (report.candidateName || "candidate").replace(/[^a-z0-9_-]+/gi, "_").slice(0, 60);
  buildReportPdf(report).save(`Interview_${name}_${new Date().toISOString().slice(0, 10)}.pdf`);
}
