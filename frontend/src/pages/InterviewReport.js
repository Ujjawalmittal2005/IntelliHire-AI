import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { interviewAPI } from '../services/api';
import { downloadReport } from '../services/interviewReport';
import { FaDownload } from 'react-icons/fa';

const InterviewReport = () => {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const localReport = useLocation().state?.finalReport;
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (localReport) {
      setReport({ ...localReport, overallScore: localReport.percentage,
        scores: { technicalAccuracy: localReport.accuracy, coverage: localReport.coverage } });
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setReport(null);
    interviewAPI.getReport(interviewId)
      .then(response => {
        if (active) setReport(response.data.data.report);
      })
      .catch(error => {
        if (active) toast.error(error.response?.data?.message || 'Failed to load report');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [interviewId, localReport]);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Report Not Found</h2>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Interview Report</h1>
              <p className="text-gray-600">
                Generated on {new Date(report.generatedAt || report.createdAt).toLocaleString()}
              </p>
            </div>
            <button onClick={() => {
              if (!report.questions?.length) return window.print();
              try { downloadReport(report); }
              catch { toast.error("PDF generation failed. Please try again."); }
            }} className="print:hidden px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center space-x-2">
              <FaDownload />
              <span>{report.questions?.length ? 'Download PDF' : 'Print / Save PDF'}</span>
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mt-6">
            {[
              ['Overall', report.overallScore ?? report.scores?.overallScore],
              ['Claim accuracy', report.scores?.technicalAccuracy],
              ['Coverage', report.scores?.coverage],
            ].map(([label, value]) => (
              <div key={label} className="text-center p-4 bg-blue-50 rounded-lg">
                <div className={`text-4xl font-bold ${getScoreColor(value)}`}>
                  {Number.isFinite(value) ? value + '%' : 'N/A'}
                </div>
                {label}
              </div>
            ))}
          </div>
          <p className="mt-4 text-gray-600">Overall marks are the average of the graded answers. Gemini grades each requirement separately. Each question earns 0 to 100 marks based on the rounded weighted average of those credits. Claim accuracy and coverage are shown for context.</p>
          {report.feedback && <p>{report.feedback}</p>}
        </div>
        {(report.questions || []).map(qa => (
          <article key={qa.questionNumber} className="bg-white rounded-xl shadow-lg p-6 mb-4">
            <h3 className="font-semibold">Q{qa.questionNumber}. {qa.question}</h3>
            <p className={getScoreColor(qa.score)}>{qa.score}/100</p>
            {qa.answer && <p className="my-3 whitespace-pre-wrap"><strong>Your answer</strong> {qa.answer}</p>}
            <p className="whitespace-pre-line">{qa.feedback}</p>
          </article>
        ))}
        {/* Actions */}
        <div className="text-center">
          <button
            onClick={() => navigate('/')}
            className="px-8 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewReport;
