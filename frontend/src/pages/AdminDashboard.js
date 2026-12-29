import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaChartBar,
  FaUsers,
  FaClock,
  FaCheckCircle,
  FaStar,
  FaFlag,
  FaSignOutAlt,
  FaChartArea,
  FaClipboard,
  FaCog,
  FaBars,
  FaTimes,
  FaCopy,
  FaKey,
} from "react-icons/fa";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAdminAuth } from "../context/AdminAuthContext";
import Logo from "../components/Logo";

const defaultOverview = {
  totalCandidates: 0,
  totalInterviews: 0,
  pendingInterviews: 0,
  completedInterviews: 0,
  shortlisted: 0,
  flagged: 0,
  averageScore: 0,
  recentInterviews: [],
  gemini: {
    status: "not-configured",
    healthy: false,
    configured: false,
    message: "Gemini status is unavailable.",
    model: "gemini-2.0-flash",
  },
  generatedAt: new Date().toISOString(),
};

const statusStyles = {
  working: {
    container: "from-green-50 to-emerald-50 border-green-300 text-green-900",
    badge: "bg-green-200 text-green-900",
    button: "bg-green-600 hover:bg-green-700",
    icon: "✅",
  },
  "not-configured": {
    container: "from-amber-50 to-yellow-50 border-amber-300 text-amber-900",
    badge: "bg-amber-200 text-amber-900",
    button: "bg-amber-600 hover:bg-amber-700",
    icon: "⚠️",
  },
  error: {
    container: "from-red-50 to-rose-50 border-red-300 text-red-900",
    badge: "bg-red-200 text-red-900",
    button: "bg-red-600 hover:bg-red-700",
    icon: "❌",
  },
  "local-fallback": {
    container: "from-sky-50 to-cyan-50 border-sky-300 text-sky-900",
    badge: "bg-sky-200 text-sky-900",
    button: "bg-sky-600 hover:bg-sky-700",
    icon: "🔄",
  },
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { admin, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [overview, setOverview] = useState(defaultOverview);
  const [analytics, setAnalytics] = useState({
    trends: { labels: [], scores: [] },
    roles: [],
    conversion: { rate: 0, shortlisted: 0, total: 0 },
    candidates: { interviews: 0, averageScore: 0, trend: [] },
  });
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState([]);
  const [sessionForm, setSessionForm] = useState({ jobRole: "", jobDescription: "", requiredSkills: "", experienceLevel: "mid", difficulty: "medium", numberOfQuestions: 10, durationMinutes: 30 });
  const [createdCode, setCreatedCode] = useState("");

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const response = await api.get("/insights/overview");
      if (response.data?.success) {
        setOverview({ ...defaultOverview, ...response.data.data });
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to load dashboard overview:", error);
      toast.error("Unable to load dashboard data.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    const ok = await fetchOverview();
    if (ok) {
      toast.success("Dashboard refreshed successfully");
    }
  };

  const handleCheckStatus = async () => {
    const ok = await fetchOverview();
    if (ok) {
      const state = overview.gemini?.status || "not-configured";
      toast.success(state === "working" ? "Gemini is working correctly" : `Gemini status: ${state}`);
    }
  };

  const handleNewInterview = () => {
    setActiveTab("interviews");
    toast.success("Create a job-specific interview session");
  };

  const fetchAnalytics = async () => {
    try {
      const [trends, roles, conversion, candidates] = await Promise.all([
        api.get("/insights/performance-trends"),
        api.get("/insights/job-role-comparison"),
        api.get("/insights/conversion-rate"),
        api.get("/insights/candidate-analytics/admin"),
      ]);
      setAnalytics({
        trends: trends.data?.data || { labels: [], scores: [] },
        roles: roles.data?.data || [],
        conversion: conversion.data?.data || { rate: 0, shortlisted: 0, total: 0 },
        candidates: candidates.data?.data || { interviews: 0, averageScore: 0, trend: [] },
      });
    } catch (error) {
      console.error("Failed to load analytics:", error);
      toast.error("Unable to load analytics data.");
    }
  };

  const fetchSessions = async () => {
    try {
      const response = await api.get("/interview/admin/sessions");
      if (response.data?.success) setSessions(response.data.data || []);
    } catch (error) { toast.error("Unable to load interview sessions"); }
  };

  const createSession = async (event) => {
    event.preventDefault();
    try {
      const response = await api.post("/interview/admin/sessions", {
        ...sessionForm,
        requiredSkills: sessionForm.requiredSkills.split(",").map((skill) => skill.trim()).filter(Boolean),
      });
      const code = response.data?.data?.session?.accessCode;
      setCreatedCode(code || "");
      setSessionForm({ ...sessionForm, jobRole: "", jobDescription: "", requiredSkills: "" });
      await fetchSessions();
      toast.success("Interview session created");
    } catch (error) { toast.error(error.response?.data?.message || "Unable to create interview session"); }
  };

  const copyCode = async (code) => {
    await navigator.clipboard.writeText(code);
    toast.success("Access code copied");
  };

  useEffect(() => {
    if (admin) {
      fetchOverview();
      fetchAnalytics();
      fetchSessions();
      const interval = setInterval(() => {
        fetchOverview();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [admin]);

  const geminiStyle = useMemo(
    () => statusStyles[overview.gemini?.status] || statusStyles["not-configured"],
    [overview.gemini]
  );

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully!");
    navigate("/admin-login");
  };

  if (!admin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const cards = [
    { icon: <FaUsers />, label: "Total Candidates", value: overview.totalCandidates, color: "blue" },
    { icon: <FaClock />, label: "Pending Interviews", value: overview.pendingInterviews, color: "yellow" },
    { icon: <FaCheckCircle />, label: "Completed", value: overview.completedInterviews, color: "green" },
    { icon: <FaStar />, label: "Shortlisted", value: overview.shortlisted, color: "purple" },
    { icon: <FaFlag />, label: "Flagged", value: overview.flagged, color: "red" },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      <div
        className={`${
          sidebarOpen ? "w-72" : "w-20"
        } relative bg-gradient-to-b from-orange-600 to-orange-800 text-white transition-all duration-300 overflow-y-auto shadow-2xl`}
      >
        <div className="p-6 flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center space-x-3">
              <div className="bg-orange-300 p-2 rounded-lg">
                <Logo size="small" />
              </div>
              <div>
                <h2 className="font-black text-lg">Interview Pro</h2>
                <p className="text-xs text-orange-100">Recruiter Portal</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-2xl hover:text-orange-200 transition-all"
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        <nav className="px-4 space-y-3 mt-8">
          {[
            { id: "dashboard", icon: <FaChartBar />, label: "Dashboard" },
            { id: "analytics", icon: <FaChartArea />, label: "Analytics & Insights" },
            { id: "interviews", icon: <FaClipboard />, label: "Interviews" },
            { id: "candidates", icon: <FaUsers />, label: "Candidates" },
            { id: "settings", icon: <FaCog />, label: "Settings" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-4 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id ? "bg-orange-500 shadow-lg" : "hover:bg-orange-700/50"
              }`}
            >
              <span className="text-2xl">{item.icon}</span>
              {sidebarOpen && <span className="font-semibold">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-orange-500/30">
          <div className={`flex items-center space-x-3 ${!sidebarOpen && "justify-center"}`}>
            <div className="w-10 h-10 bg-orange-400 rounded-full flex items-center justify-center font-bold text-orange-900">
              {admin.name?.charAt(0) || "A"}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{admin.name || "Admin"}</p>
                <p className="text-xs text-orange-200 truncate">{admin.email}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className={`w-full mt-3 flex items-center space-x-2 px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-all font-semibold text-sm ${
              !sidebarOpen && "justify-center"
            }`}
          >
            <FaSignOutAlt />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="bg-white shadow-md px-8 py-6 flex justify-between items-center border-b-2 border-orange-200">
          <h1 className="text-3xl font-black text-gray-800">🎯 Recruiter Dashboard</h1>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "⏳ Refreshing..." : "📊 Refresh"}
            </button>
            <button
              onClick={handleNewInterview}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-semibold"
            >
              ➕ New Interview
            </button>
          </div>
        </div>

        <div className="p-8">
          {activeTab === "dashboard" && (
            <div className="space-y-8">
              <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl p-6 border-2 border-orange-200">
                <p className="text-gray-700 font-medium">
                  Welcome to the recruitment management portal • Last updated: {new Date(overview.generatedAt).toLocaleString()}
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {cards.map((card, idx) => (
                  <div
                    key={idx}
                    className={`bg-white rounded-xl p-5 shadow-lg border-l-4 ${
                      card.color === "blue"
                        ? "border-blue-500"
                        : card.color === "yellow"
                        ? "border-yellow-500"
                        : card.color === "green"
                        ? "border-green-500"
                        : card.color === "purple"
                        ? "border-purple-500"
                        : "border-red-500"
                    } transform hover:scale-105 transition-all cursor-pointer`}
                  >
                    <div
                      className={`text-3xl mb-2 ${
                        card.color === "blue"
                          ? "text-blue-500"
                          : card.color === "yellow"
                          ? "text-yellow-500"
                          : card.color === "green"
                          ? "text-green-500"
                          : card.color === "purple"
                          ? "text-purple-500"
                          : "text-red-500"
                      }`}
                    >
                      {card.icon}
                    </div>
                    <p className="text-gray-600 text-sm font-medium">{card.label}</p>
                    <p className="text-2xl font-black text-gray-800">{card.value}</p>
                  </div>
                ))}
              </div>

              <div
                className={`bg-gradient-to-r ${geminiStyle.container} rounded-xl p-6 border-2 flex items-center space-x-6`}
              >
                <div className="text-5xl">{geminiStyle.icon}</div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg">Gemini AI Status</h3>
                  <p className="font-medium">{overview.gemini?.message || "Gemini status is unavailable."}</p>
                  <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${geminiStyle.badge}`}>
                    Model: {overview.gemini?.model || "gemini-2.0-flash"}
                  </span>
                </div>
                <button
                  onClick={handleCheckStatus}
                  disabled={loading}
                  className={`px-5 py-2 text-white rounded-lg transition-all font-semibold disabled:opacity-60 disabled:cursor-not-allowed ${geminiStyle.button}`}
                >
                  {loading ? "⏳ Checking..." : "✓ Check Status"}
                </button>
              </div>

              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="px-8 py-6 bg-gradient-to-r from-orange-50 to-yellow-50 border-b-2 border-orange-200 flex justify-between items-center">
                  <h2 className="text-xl font-black text-gray-800">
                    📌 Recent Interview Starts <span className="text-xs bg-orange-500 text-white px-2 py-1 rounded ml-2">30 sec</span>
                  </h2>
                  <p className="text-sm text-gray-600">
                    When candidates started their interviews • Auto-updates every 30 seconds
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100 border-b-2 border-gray-300">
                      <tr>
                        <th className="px-6 py-4 text-left font-bold text-gray-800">Candidate</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-800">Job Role</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-800">Started At</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-800">Difficulty</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-800">Status</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-800">Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.recentInterviews.length ? (
                        overview.recentInterviews.map((entry) => (
                          <tr key={`${entry.candidateName}-${entry.startedAt}`} className="border-b hover:bg-gray-50">
                            <td className="px-6 py-4 text-gray-800 font-medium">{entry.candidateName}</td>
                            <td className="px-6 py-4 text-gray-600">{entry.jobRole}</td>
                            <td className="px-6 py-4 text-gray-600">{new Date(entry.startedAt).toLocaleString()}</td>
                            <td className="px-6 py-4 text-gray-600 capitalize">{entry.difficulty}</td>
                            <td className="px-6 py-4 text-gray-600 capitalize">{entry.status}</td>
                            <td className="px-6 py-4 text-gray-600">{entry.score ?? "-"}</td>
                          </tr>
                        ))
                      ) : (
                        <tr className="border-b hover:bg-gray-50">
                          <td className="px-6 py-4 text-gray-800 font-medium">No interviews yet</td>
                          <td className="px-6 py-4 text-gray-600">-</td>
                          <td className="px-6 py-4 text-gray-600">-</td>
                          <td className="px-6 py-4 text-gray-600">-</td>
                          <td className="px-6 py-4 text-gray-600">-</td>
                          <td className="px-6 py-4 text-gray-600">-</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <AnalyticsPanel analytics={analytics} averageScore={overview.averageScore} />
          )}

          {activeTab === "interviews" && (
            <InterviewSessionsPanel
              form={sessionForm}
              setForm={setSessionForm}
              createSession={createSession}
              sessions={sessions}
              createdCode={createdCode}
              copyCode={copyCode}
            />
          )}

          {activeTab === "candidates" && (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <FaUsers className="text-6xl text-green-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Candidates</h2>
              <p className="text-gray-600">Candidates tracked: {overview.totalCandidates}</p>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <FaCog className="text-6xl text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Settings</h2>
              <p className="text-gray-600">AI provider: {overview.gemini?.provider || "gemini"}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

const InterviewSessionsPanel = ({ form, setForm, createSession, sessions, createdCode, copyCode }) => (
  <div className="space-y-6">
    <div><h2 className="text-2xl font-black text-gray-800">Create Interview Session</h2><p className="mt-1 text-gray-600">Create a job-specific interview and share its secure access code.</p></div>
    <form onSubmit={createSession} className="rounded-xl bg-white p-6 shadow-lg">
      <div className="grid gap-4 md:grid-cols-2">
        <input required value={form.jobRole} onChange={(e) => setForm({ ...form, jobRole: e.target.value })} placeholder="Target job role, e.g. Generative AI Engineer" className="rounded-lg border p-3" />
        <input value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} placeholder="Required skills: Python, LLMs, RAG" className="rounded-lg border p-3" />
        <select value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })} className="rounded-lg border p-3"><option value="entry">Entry level</option><option value="mid">Mid level</option><option value="senior">Senior level</option></select>
        <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="rounded-lg border p-3"><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select>
        <input type="number" min="3" max="20" value={form.numberOfQuestions} onChange={(e) => setForm({ ...form, numberOfQuestions: e.target.value })} placeholder="Number of questions" className="rounded-lg border p-3" />
        <input type="number" min="5" max="180" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} placeholder="Duration in minutes" className="rounded-lg border p-3" />
      </div>
      <textarea value={form.jobDescription} onChange={(e) => setForm({ ...form, jobDescription: e.target.value })} placeholder="Job description and assessment requirements" className="mt-4 min-h-28 w-full rounded-lg border p-3" />
      <button className="mt-4 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-3 font-bold text-white hover:bg-orange-700"><FaKey /> Create & Generate Code</button>
      {createdCode && <div className="mt-4 flex items-center justify-between rounded-lg bg-green-50 p-4 text-green-800"><span>New access code: <strong className="tracking-widest">{createdCode}</strong></span><button type="button" onClick={() => copyCode(createdCode)} className="rounded bg-green-600 px-3 py-2 text-white"><FaCopy /></button></div>}
    </form>
    <div className="rounded-xl bg-white p-6 shadow-lg"><h3 className="text-xl font-black text-gray-800">Created Sessions</h3><div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-3">Role</th><th className="p-3">Access Code</th><th className="p-3">Status</th><th className="p-3">Candidate</th><th className="p-3">Result</th><th className="p-3">Expires</th></tr></thead><tbody>{sessions.length ? sessions.map((session) => <tr key={session.id} className="border-b"><td className="p-3 font-bold">{session.jobRole}</td><td className="p-3 font-mono">{session.accessCode}<button type="button" onClick={() => copyCode(session.accessCode)} className="ml-2 text-orange-600"><FaCopy /></button></td><td className="p-3 capitalize">{session.status}</td><td className="p-3">{session.candidateName || "Not joined"}</td><td className="p-3 font-bold">{session.averageScore == null ? "-" : `${session.averageScore}%`}</td><td className="p-3">{new Date(session.expiresAt).toLocaleDateString()}</td></tr>) : <tr><td colSpan="6" className="p-6 text-center text-gray-500">No sessions created yet.</td></tr>}</tbody></table></div></div>
  </div>
);

const AnalyticsPanel = ({ analytics, averageScore }) => {
  const maxScore = Math.max(100, ...analytics.trends.scores);
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black text-gray-800">Analytics & Insights</h2>
        <p className="mt-1 text-gray-600">Understand candidate performance, role fit, and hiring conversion.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <InsightCard label="Average Score" value={`${averageScore}%`} color="orange" />
        <InsightCard label="Completed Interviews" value={overviewCompleted(analytics)} color="green" />
        <InsightCard label="Shortlist Rate" value={`${analytics.conversion.rate}%`} color="blue" />
        <InsightCard label="Candidates Tracked" value={analytics.candidates.interviews} color="purple" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl bg-white p-6 shadow-lg">
          <h3 className="text-lg font-black text-gray-800">Performance Trend</h3>
          <div className="mt-6 flex h-56 items-end gap-3 border-b border-l border-gray-200 px-4 pb-0">
            {analytics.trends.scores.length ? analytics.trends.scores.map((score, index) => (
              <div key={`${analytics.trends.labels[index]}-${index}`} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-bold text-gray-600">{score}</span>
                <div className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-orange-600 to-amber-400" style={{ height: `${(score / maxScore) * 85}%` }} title={`${analytics.trends.labels[index]}: ${score}%`} />
                <span className="text-[10px] text-gray-500">{analytics.trends.labels[index]}</span>
              </div>
            )) : <p className="m-auto text-sm text-gray-500">No completed interview scores yet.</p>}
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-lg">
          <h3 className="text-lg font-black text-gray-800">Job Role Comparison</h3>
          <div className="mt-5 space-y-4">
            {analytics.roles.length ? analytics.roles.map((role) => (
              <div key={role.role}>
                <div className="mb-1 flex justify-between text-sm"><span className="font-semibold text-gray-700">{role.role}</span><span className="font-black text-orange-600">{role.averageScore}%</span></div>
                <div className="h-3 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-orange-500" style={{ width: `${role.averageScore}%` }} /></div>
              </div>
            )) : <p className="text-sm text-gray-500">No role comparison data yet.</p>}
          </div>
        </section>
      </div>

      <section className="rounded-xl bg-white p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="text-lg font-black text-gray-800">Hiring Conversion</h3><p className="text-sm text-gray-500">Candidates shortlisted from all tracked interviews</p></div>
          <div className="text-4xl font-black text-green-600">{analytics.conversion.rate}%</div>
        </div>
        <div className="mt-5 h-4 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400" style={{ width: `${analytics.conversion.rate}%` }} /></div>
        <p className="mt-3 text-sm text-gray-600">{analytics.conversion.shortlisted} shortlisted of {analytics.conversion.total} interviews</p>
      </section>
    </div>
  );
};

const overviewCompleted = (analytics) => analytics.trends.scores.length;

const InsightCard = ({ label, value, color }) => {
  const colors = { orange: "border-orange-500 text-orange-600", green: "border-green-500 text-green-600", blue: "border-blue-500 text-blue-600", purple: "border-purple-500 text-purple-600" };
  return <div className={`rounded-xl border-l-4 bg-white p-5 shadow-lg ${colors[color]}`}><p className="text-sm font-medium text-gray-500">{label}</p><p className="mt-1 text-3xl font-black">{value}</p></div>;
};
