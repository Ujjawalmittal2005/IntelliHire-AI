import React, { useEffect, useState } from "react";
import { FaEye, FaFileAlt, FaStar } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import CandidateLayout from "../../components/CandidateLayout";
import { useCandidateAuth } from "../../context/CandidateAuthContext";
import api from "../../services/api";

const numberOrZero = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);

const normalizeReport = (report = {}) => {
  const scores = report.scores || {};
  const answers = report.questionsAnswers || report.questions || [];
  const completedAt = report.interview?.completedAt || report.updatedAt || report.createdAt || new Date().toISOString();

  return {
    ...report,
    _id: report._id || report.interviewId || completedAt,
    interview: { ...(report.interview || {}), completedAt },
    scores: {
      overallScore: numberOrZero(scores.overallScore ?? report.overallScore),
      technicalScore: numberOrZero(scores.technicalScore ?? scores.technicalAccuracy),
      communicationScore: numberOrZero(scores.communicationScore ?? scores.communicationClarity),
      problemSolvingScore: numberOrZero(scores.problemSolvingScore ?? scores.depthOfKnowledge),
      confidenceScore: numberOrZero(scores.confidenceScore ?? scores.confidence ?? report.confidence ?? 0),
    },
    strengths: Array.isArray(report.strengths) ? report.strengths : [],
    improvements: Array.isArray(report.improvements) ? report.improvements : [],
    questionsAnswers: Array.isArray(answers) ? answers : [],
    overallFeedback: report.overallFeedback || report.feedback || "No overall feedback is available yet.",
  };
};

const CandidateReports = () => {
  const { candidate } = useCandidateAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!candidate?._id) {
      setLoading(false);
      return;
    }

    const loadReports = async () => {
      try {
        const response = await api.get(`/interview/candidate/${candidate._id}/reports`);
        const data = Array.isArray(response.data?.data) ? response.data.data : [];
        setReports(data.map(normalizeReport));

        const interviewId = new URLSearchParams(location.search).get("interviewId");
        if (interviewId) {
          const reportResponse = await api.get(`/interview/report/${interviewId}`);
          const report = reportResponse.data?.data?.report;
          if (report) setSelectedReport(normalizeReport(report));
        }
      } catch (error) {
        console.error("Error loading reports:", error);
        toast.error(error.response?.data?.message || "Unable to load reports");
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, [candidate?._id, location.search]);

  const downloadReport = (report) => {
    const reportContent = [
      "AI Interview Report",
      "===================",
      `Candidate: ${candidate?.name || "Candidate"}`,
      `Email: ${candidate?.email || ""}`,
      `Date: ${new Date(report.interview.completedAt).toLocaleDateString()}`,
      `Overall Score: ${report.scores.overallScore}%`,
      `Technical Score: ${report.scores.technicalScore}%`,
      `Depth of Knowledge: ${report.scores.problemSolvingScore}%`,
      "",
      "Questions & Answers:",
      ...report.questionsAnswers.map((qa, index) => `Q${index + 1}: ${qa.question || ""}\nAnswer: ${qa.answer || ""}\nScore: ${numberOrZero(qa.score)}%`),
      "",
      `Overall Feedback: ${report.overallFeedback}`,
    ].join("\n");

    const url = URL.createObjectURL(new Blob([reportContent], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `interview-report-${report._id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (selectedReport) {
    return (
      <CandidateLayout>
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 p-8 text-white shadow-xl shadow-orange-100">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black">Interview Report</h1>
                <p className="mt-2 text-sm text-orange-50">{new Date(selectedReport.interview.completedAt).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => downloadReport(selectedReport)} className="rounded-xl bg-white/20 px-4 py-2.5 text-sm font-bold hover:bg-white/30">Download</button>
                <button onClick={() => { setSelectedReport(null); navigate("/candidate/reports"); }} className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-orange-600">Back to Reports</button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-5">
            <ScoreCard label="Overall" value={selectedReport.scores.overallScore} />
            <ScoreCard label="Technical" value={selectedReport.scores.technicalScore} />
            <ScoreCard label="Confidence" value={selectedReport.scores.confidenceScore} />
            <ScoreCard label="Depth of Knowledge" value={selectedReport.scores.problemSolvingScore} />
            <ScoreCard label="Questions" value={selectedReport.questionsAnswers.length} suffix="" />
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-800">Questions & Answers</h2>
            <div className="mt-5 space-y-4">
              {selectedReport.questionsAnswers.length ? selectedReport.questionsAnswers.map((qa, index) => (
                <article key={`${qa.questionNumber || index}-${index}`} className="rounded-xl border border-slate-200 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-bold text-slate-800">Question {qa.questionNumber || index + 1}</h3>
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-black text-orange-700">{numberOrZero(qa.score)}%</span>
                  </div>
                  <p className="mt-3 text-slate-700">{qa.question || "Question unavailable"}</p>
                  <div className="mt-3 rounded-lg bg-slate-50 p-4 text-sm text-slate-600"><strong>Your answer:</strong> {qa.answer || "No answer recorded"}</div>
                  {qa.feedback && <p className="mt-3 text-sm text-slate-500"><strong>Feedback:</strong> {qa.feedback}</p>}
                </article>
              )) : <p className="text-sm text-slate-500">No question breakdown is available for this report.</p>}
            </div>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-800">Overall Feedback</h2>
            <p className="mt-3 leading-7 text-slate-600">{selectedReport.overallFeedback}</p>
          </div>
        </div>
      </CandidateLayout>
    );
  }

  return (
    <CandidateLayout>
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 p-8 text-white shadow-xl shadow-orange-100">
          <h1 className="text-3xl font-black">My Assessment Reports</h1>
          <p className="mt-2 text-orange-50">Review your interview performance and answer accuracy.</p>
        </div>

        {loading ? <p className="py-12 text-center text-slate-500">Loading reports...</p> : reports.length === 0 ? (
          <div className="rounded-2xl border border-orange-100 bg-white p-12 text-center shadow-sm">
            <FaFileAlt className="mx-auto text-5xl text-orange-200" />
            <h2 className="mt-4 text-2xl font-black text-slate-800">No Reports Yet</h2>
            <p className="mt-2 text-slate-500">Complete an interview to generate your first report.</p>
            <button onClick={() => navigate("/interview")} className="mt-6 rounded-xl bg-orange-500 px-6 py-3 font-black text-white">Start Interview</button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {reports.map((report) => (
              <article key={report._id} className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3"><FaFileAlt className="text-2xl text-orange-500" /><div><h2 className="font-black text-slate-800">Interview Report</h2><p className="text-sm text-slate-500">{new Date(report.interview.completedAt).toLocaleDateString()}</p></div></div>
                  <div className="text-right"><p className="text-3xl font-black text-orange-500">{report.scores.overallScore}%</p><p className="flex items-center justify-end gap-1 text-xs text-slate-500"><FaStar className="text-yellow-500" /> Overall</p></div>
                </div>
                <div className="mt-5 grid grid-cols-4 gap-2 text-center text-xs"><Metric label="Technical" value={report.scores.technicalScore} /><Metric label="Confidence" value={report.scores.confidenceScore} /><Metric label="Knowledge" value={report.scores.problemSolvingScore} /><Metric label="Questions" value={report.questionsAnswers.length} suffix="" /></div>
                <button onClick={() => setSelectedReport(report)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 font-black text-white hover:bg-orange-600"><FaEye /> View Full Report</button>
              </article>
            ))}
          </div>
        )}
      </div>
    </CandidateLayout>
  );
};

const ScoreCard = ({ label, value, suffix = "%" }) => <div className="rounded-2xl border border-orange-100 bg-white p-5 text-center shadow-sm"><p className="text-3xl font-black text-orange-500">{value}{suffix}</p><p className="mt-1 text-xs font-bold text-slate-500">{label}</p></div>;
const Metric = ({ label, value, suffix = "%" }) => <div className="rounded-lg bg-orange-50 p-3"><p className="font-black text-orange-600">{value}{suffix}</p><p className="mt-1 text-slate-500">{label}</p></div>;

export default CandidateReports;
