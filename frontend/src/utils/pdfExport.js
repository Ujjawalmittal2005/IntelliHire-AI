import jsPDF from "jspdf";
import html2canvas from "html2canvas";

/**
 * Export report to PDF
 * @param {Object} report - Report data object
 * @param {Object} interview - Interview data object
 * @param {Object} candidate - Candidate data object
 */
export const exportReportToPDF = async (report, interview, candidate) => {
  try {
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let yPosition = 20;

    // Header with gradient effect (simulated with colors)
    pdf.setFillColor(102, 126, 234); // Purple
    pdf.rect(0, 0, pageWidth, 40, "F");

    // Title
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont("helvetica", "bold");
    pdf.text("Interview Report", pageWidth / 2, 15, { align: "center" });

    pdf.setFontSize(12);
    pdf.setFont("helvetica", "normal");
    pdf.text("IntelliHire-AI - Next-Gen Hiring Platform", pageWidth / 2, 25, {
      align: "center",
    });

    pdf.setTextColor(200, 200, 200);
    pdf.setFontSize(10);
    pdf.text(
      `Generated on ${new Date().toLocaleDateString()}`,
      pageWidth / 2,
      32,
      { align: "center" }
    );

    yPosition = 50;

    // Candidate Information
    pdf.setFillColor(248, 250, 252);
    pdf.rect(10, yPosition, pageWidth - 20, 35, "F");

    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text("Candidate Information", 15, yPosition + 8);

    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.text(`Name: ${candidate?.name || "N/A"}`, 15, yPosition + 16);
    pdf.text(`Email: ${candidate?.email || "N/A"}`, 15, yPosition + 22);
    pdf.text(
      `Experience: ${candidate?.experience || "N/A"} years`,
      15,
      yPosition + 28
    );

    yPosition += 45;

    // Interview Details
    pdf.setFillColor(248, 250, 252);
    pdf.rect(10, yPosition, pageWidth - 20, 30, "F");

    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text("Interview Details", 15, yPosition + 8);

    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.text(
      `Position: ${interview?.jobDescription?.title || "N/A"}`,
      15,
      yPosition + 16
    );
    pdf.text(
      `Date: ${
        interview?.createdAt
          ? new Date(interview.createdAt).toLocaleDateString()
          : "N/A"
      }`,
      15,
      yPosition + 22
    );

    yPosition += 40;

    // Performance Scores
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(102, 126, 234);
    pdf.text("Performance Scores", 15, yPosition);

    yPosition += 10;

    const scores = [
      {
        label: "Overall Score",
        value: report?.overallScore || 0,
        color: [102, 126, 234],
      },
      {
        label: "Technical Skills",
        value: interview?.scores?.technical || 0,
        color: [16, 185, 129],
      },
      {
        label: "Communication",
        value: interview?.scores?.communication || 0,
        color: [59, 130, 246],
      },
      {
        label: "Confidence",
        value: interview?.scores?.confidence || 0,
        color: [245, 158, 11],
      },
      {
        label: "Domain Knowledge",
        value: interview?.scores?.domainKnowledge || 0,
        color: [168, 85, 247],
      },
    ];

    scores.forEach((score, index) => {
      const barY = yPosition + index * 15;

      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.text(score.label, 15, barY + 4);

      // Progress bar background
      pdf.setFillColor(229, 231, 235);
      pdf.rect(80, barY, 100, 6, "F");

      // Progress bar fill
      pdf.setFillColor(...score.color);
      pdf.rect(80, barY, score.value, 6, "F");

      // Score text
      pdf.setTextColor(...score.color);
      pdf.setFont("helvetica", "bold");
      pdf.text(`${score.value}%`, 185, barY + 4);
    });

    yPosition += scores.length * 15 + 15;

    // Add new page if needed
    if (yPosition > pageHeight - 60) {
      pdf.addPage();
      yPosition = 20;
    }

    // Strengths
    if (
      interview?.aiEvaluation?.strengths &&
      interview.aiEvaluation.strengths.length > 0
    ) {
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(16, 185, 129);
      pdf.text("✓ Strengths", 15, yPosition);

      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(0, 0, 0);

      interview.aiEvaluation.strengths.forEach((strength, index) => {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          yPosition = 20;
        }
        const lines = pdf.splitTextToSize(`• ${strength}`, pageWidth - 30);
        pdf.text(lines, 15, yPosition);
        yPosition += lines.length * 5 + 3;
      });

      yPosition += 5;
    }

    // Weaknesses
    if (
      interview?.aiEvaluation?.weaknesses &&
      interview.aiEvaluation.weaknesses.length > 0
    ) {
      if (yPosition > pageHeight - 60) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(239, 68, 68);
      pdf.text("✗ Areas for Improvement", 15, yPosition);

      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(0, 0, 0);

      interview.aiEvaluation.weaknesses.forEach((weakness, index) => {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          yPosition = 20;
        }
        const lines = pdf.splitTextToSize(`• ${weakness}`, pageWidth - 30);
        pdf.text(lines, 15, yPosition);
        yPosition += lines.length * 5 + 3;
      });

      yPosition += 5;
    }

    // Recommendations
    if (
      interview?.aiEvaluation?.recommendations &&
      interview.aiEvaluation.recommendations.length > 0
    ) {
      if (yPosition > pageHeight - 60) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(59, 130, 246);
      pdf.text("💡 Recommendations", 15, yPosition);

      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(0, 0, 0);

      interview.aiEvaluation.recommendations.forEach(
        (recommendation, index) => {
          if (yPosition > pageHeight - 30) {
            pdf.addPage();
            yPosition = 20;
          }
          const lines = pdf.splitTextToSize(
            `• ${recommendation}`,
            pageWidth - 30
          );
          pdf.text(lines, 15, yPosition);
          yPosition += lines.length * 5 + 3;
        }
      );
    }

    // Footer
    const totalPages = pdf.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text(
        `IntelliHire-AI | Page ${i} of ${totalPages} | Confidential Document`,
        pageWidth / 2,
        pageHeight - 10,
        { align: "center" }
      );
    }

    // Save PDF
    const fileName = `Interview_Report_${candidate?.name?.replace(
      /\s+/g,
      "_"
    )}_${new Date().toISOString().split("T")[0]}.pdf`;
    pdf.save(fileName);

    return true;
  } catch (error) {
    console.error("Error generating PDF:", error);
    throw error;
  }
};

/**
 * Export element to PDF using html2canvas
 * @param {string} elementId - ID of the HTML element to export
 * @param {string} fileName - Name of the PDF file
 */
export const exportElementToPDF = async (
  elementId,
  fileName = "report.pdf"
) => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error("Element not found");
    }

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const imgX = (pdfWidth - imgWidth * ratio) / 2;
    const imgY = 10;

    pdf.addImage(
      imgData,
      "PNG",
      imgX,
      imgY,
      imgWidth * ratio,
      imgHeight * ratio
    );
    pdf.save(fileName);

    return true;
  } catch (error) {
    console.error("Error exporting to PDF:", error);
    throw error;
  }
};
