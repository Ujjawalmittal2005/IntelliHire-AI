import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCandidateAuth } from "../context/CandidateAuthContext";
import {
  FaFileAlt,
  FaSignOutAlt,
  FaMicrophone,
  FaChartBar,
  FaFileUpload,
  FaHome,
} from "react-icons/fa";

const CandidateLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { candidate, logout } = useCandidateAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { path: "/candidate/dashboard", icon: FaHome, label: "Candidate Dashboard" },
    { path: "/interview", icon: FaChartBar, label: "Start Aptitude Assessment" },
    { path: "/candidate/reports", icon: FaFileAlt, label: "My Assessment Reports" },
    { path: "/candidate/profile", icon: FaFileUpload, label: "CV Parsing" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleNavigation = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-[#fffdf4]">
      {/* Sidebar */}
      {sidebarOpen && <button aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden" />}
      <div className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-gradient-to-b from-orange-500 via-orange-500 to-orange-600 shadow-xl transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-300/40 text-xl font-black text-white">
            {candidate?.name?.charAt(0).toUpperCase() || "C"}
          </div>
          <div className="min-w-0">
            <p className="truncate font-black text-white">{candidate?.name || "Candidate"}</p>
            <button onClick={() => navigate("/candidate/profile")} className="text-xs font-semibold text-orange-100 hover:text-white">
              View Profile
            </button>
          </div>
        </div>

        <nav className="mt-5 space-y-2 px-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={handleNavigation}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all ${
                  isActive
                    ? "bg-white text-orange-600 shadow-lg"
                    : "text-white hover:bg-orange-400"
                }`}
              >
                <Icon className="shrink-0 text-lg" />
                <span className="leading-5">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 font-black text-white transition hover:bg-red-600"
          >
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="min-h-screen lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b border-orange-100 bg-white shadow-sm">
          <div className="flex items-center justify-between px-4 py-4 md:px-8">
              <button aria-label="Open navigation" onClick={() => setSidebarOpen(true)} className="mr-3 rounded-lg p-2 text-orange-500 hover:bg-orange-50 lg:hidden">
                <span className="text-xl">☰</span>
              </button>
              <h1 className="text-xl font-black text-orange-500 md:text-2xl">
                Welcome back, {candidate?.name || "Candidate"}!
              </h1>

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-400 font-black text-white">
                  {candidate?.name?.charAt(0).toUpperCase() || "C"}
                </div>
                <button
                  onClick={() => navigate("/interview")}
                  className="hidden items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-orange-100 transition hover:bg-orange-600 sm:flex"
                >
                  <FaMicrophone />
                  Start Mock Interview
                </button>
              </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
};

export default CandidateLayout;
