import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FaArrowRight,
  FaBriefcase,
  FaChartLine,
  FaClipboardList,
  FaEdit,
  FaFileAlt,
  FaGraduationCap,
  FaKey,
  FaRocket,
  FaStar,
  FaUser,
  FaUserCheck,
  FaUpload,
} from "react-icons/fa";
import CandidateLayout from "../../components/CandidateLayout";
import { useCandidateAuth } from "../../context/CandidateAuthContext";
import api from "../../services/api";

const CandidateDashboard = () => {
  const navigate = useNavigate();
  const { candidate } = useCandidateAuth();
  const [reports, setReports] = useState([]);
  const [accessCode, setAccessCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);

  useEffect(() => {
    const fetchReports = async () => {
      if (!candidate?._id) return;
      try {
        const response = await api.get(`/interview/candidate/${candidate._id}/reports`);
        if (response.data.success) setReports(response.data.data || []);
      } catch (error) {
        console.error("Unable to load candidate reports:", error);
      }
    };

    fetchReports();
  }, [candidate?._id]);

  const completedReports = reports.filter(
    (report) => report?.interview?.status === "completed" || report?.status === "completed"
  );
  const scores = reports
    .map((report) => Number(report?.scores?.overallScore ?? report?.overallScore))
    .filter((score) => Number.isFinite(score) && score > 0);
  const averageScore = scores.length
    ? `${Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)}%`
    : "0.0%";

  const redeemInterview = async (event) => {
    event.preventDefault();
    if (!accessCode.trim()) return;
    try {
      setRedeeming(true);
      const response = await api.post("/interview/redeem", { accessCode });
      const interviewId = response.data?.data?.interviewId;
      if (!interviewId) throw new Error("Invalid interview session response");
      navigate(`/interview?session=${interviewId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to open interview code");
    } finally {
      setRedeeming(false);
    }
  };

  const displayName = candidate?.name || "Candidate";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <CandidateLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-black text-slate-800 md:text-3xl">
            Candidate Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your interview progress and performance
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <SummaryCard
                icon={FaClipboardList}
                label="Total Interviews"
                value={reports.length || 0}
                tone="blue"
              />
              <SummaryCard
                icon={FaStar}
                label="Completed"
                value={completedReports.length || 0}
                tone="green"
              />
              <SummaryCard
                icon={FaBriefcase}
                label="Average Score"
                value={averageScore}
                tone="purple"
              />
              <SummaryCard
                icon={FaUserCheck}
                label="Pending"
                value={Math.max(0, reports.length - completedReports.length)}
                tone="orange"
              />
            </div>

            <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-wide text-orange-500">
                    Keep building momentum
                  </p>
                  <h2 className="mt-2 text-2xl font-black text-slate-800">
                    Ready for your next practice round?
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                    Practice role-specific questions, improve your accuracy, and review your feedback after every attempt.
                  </p>
                </div>
                <button
                  onClick={() => navigate("/interview")}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-black text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
                >
                  <FaRocket />
                  Start Mock Interview
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-orange-50 p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <FaKey className="text-xl text-orange-600" />
                <div><h2 className="text-lg font-black text-slate-800">Join a job-specific interview</h2><p className="text-sm text-slate-500">Enter the access code shared by the recruiter.</p></div>
              </div>
              <form onSubmit={redeemInterview} className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input value={accessCode} onChange={(event) => setAccessCode(event.target.value.toUpperCase())} maxLength={10} placeholder="10-character interview code" className="min-w-0 flex-1 rounded-xl border border-orange-200 bg-white px-4 py-3 font-bold tracking-widest text-slate-800 outline-none focus:border-orange-500" />
                <button disabled={redeeming} className="rounded-xl bg-orange-600 px-5 py-3 font-black text-white disabled:opacity-60">{redeeming ? "Opening..." : "Join Interview"}</button>
              </form>
            </div>

            <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-slate-800">Quick Actions</h2>
                  <p className="mt-1 text-sm text-slate-500">Manage your candidate workspace</p>
                </div>
                <FaChartLine className="text-orange-400" />
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <ActionButton icon={FaFileAlt} label="View Reports" onClick={() => navigate("/candidate/reports")} />
                <ActionButton icon={FaEdit} label="Edit Profile" onClick={() => navigate("/candidate/profile")} />
                <ActionButton icon={FaUpload} label="Upload CV" onClick={() => navigate("/candidate/profile")} />
              </div>
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-lg font-black text-orange-600">
                  {initial}
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-800">Profile Information</h2>
                  <p className="text-xs text-slate-400">Your candidate snapshot</p>
                </div>
              </div>
              <button
                aria-label="Edit profile"
                title="Edit profile"
                onClick={() => navigate("/candidate/profile")}
                className="text-slate-400 transition hover:text-orange-500"
              >
                <FaEdit />
              </button>
            </div>

            <div className="mt-7 space-y-5">
              <ProfileField icon={FaUser} label="Name" value={displayName} />
              <ProfileField icon={FaUser} label="Email" value={candidate?.email || "Not provided"} />
              <ProfileField icon={FaBriefcase} label="Job Role" value={candidate?.jobRole || "Not provided"} />
              <ProfileField icon={FaGraduationCap} label="Experience" value={`${candidate?.experience || 0} years`} />
            </div>

            <button
              onClick={() => navigate("/candidate/profile")}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200 px-4 py-3 text-sm font-bold text-orange-600 transition hover:bg-orange-50"
            >
              Update Profile
              <FaArrowRight className="text-xs" />
            </button>
          </aside>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border-l-4 border-red-500 bg-red-50 px-5 py-4 text-red-800 shadow-sm">
          <FaUserCheck className="shrink-0 text-xl text-red-500" />
          <div>
            <h2 className="font-black">Interview Rules</h2>
            <p className="mt-1 text-sm text-red-700">
              Keep only yourself visible, stay on the interview tab, and remain attentive during proctored sessions.
            </p>
          </div>
        </div>
      </div>
    </CandidateLayout>
  );
};

const toneClasses = {
  blue: "bg-sky-50 text-sky-500",
  green: "bg-emerald-50 text-emerald-500",
  purple: "bg-fuchsia-50 text-fuchsia-500",
  orange: "bg-orange-50 text-orange-500",
};

const SummaryCard = ({ icon: Icon, label, value, tone }) => (
  <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
    <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${toneClasses[tone]}`}>
      <Icon />
    </div>
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-black text-slate-800">{value}</p>
    </div>
  </div>
);

const ProfileField = ({ icon: Icon, label, value }) => (
  <div>
    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-1 flex items-center gap-2 font-bold text-slate-700">
      <Icon className="text-sm text-orange-400" />
      <span className="truncate">{value}</span>
    </p>
  </div>
);

const ActionButton = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-bold text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
  >
    <Icon className="text-orange-500" />
    {label}
  </button>
);

export default CandidateDashboard;
