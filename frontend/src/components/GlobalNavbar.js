import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Logo from "./Logo";

const GlobalNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Don't show on landing page as it has its own header
  if (location.pathname === "/") {
    return null;
  }

  return (
    <header className="z-50 backdrop-blur-xl bg-white shadow-md border-b border-gray-200 sticky top-0">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex justify-between items-center">
        <div
          className="flex items-center space-x-3 group cursor-pointer"
          onClick={() => navigate("/")}
        >
          <div className="relative">
            <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-2.5 rounded-xl">
              <Logo
                size="default"
                className="transform group-hover:scale-110 transition-transform"
              />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              IntelliHire-AI
            </h1>
            <p className="text-xs text-gray-500">Next-Gen Hiring Platform</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate("/candidate/profile")}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all font-semibold text-sm"
          >
            Candidate Portal
          </button>
          <button
            onClick={() => navigate("/interview")}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition-all transform hover:scale-105 font-bold text-sm"
          >
            Take an Interview
          </button>
        </div>
      </div>
    </header>
  );
};

export default GlobalNavbar;
