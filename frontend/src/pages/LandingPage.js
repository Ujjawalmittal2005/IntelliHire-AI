import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FaMicrophone,
  FaChartLine,
  FaUserTie,
  FaBrain,
  FaVideo,
  FaCheckCircle,
  FaStar,
  FaRocket,
  FaShieldAlt,
  FaUser,
} from "react-icons/fa";
import Logo from "../components/Logo";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Navigation Header */}
      <header className="z-50 backdrop-blur-xl bg-black/30 border-b border-white/10 sticky top-0">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5 flex justify-between items-center">
          <div
            className="flex items-center space-x-3 group cursor-pointer"
            onClick={() => navigate("/")}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-lg group-hover:blur-xl transition-all opacity-75"></div>
              <div className="relative bg-gradient-to-br from-purple-600 to-pink-600 p-3 rounded-2xl">
                <Logo
                  size="default"
                  className="transform group-hover:scale-110 transition-transform"
                />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                IntelliHire-AI
              </h1>
              <p className="text-xs text-gray-400">Next-Gen Hiring Platform</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate("/candidate/profile")}
              className="px-5 py-2.5 bg-white/10 backdrop-blur-sm text-white rounded-lg hover:bg-white/20 transition-all border border-white/20 font-semibold text-sm"
            >
              Candidate Portal
            </button>
            <button
              onClick={() => navigate("/interview")}
              className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-xl hover:shadow-purple-500/50 transition-all transform hover:scale-105 font-bold text-sm"
            >
              Take an Interview
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10">
        <section className="max-w-7xl mx-auto px-6 lg:px-8 pt-20 pb-32">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 px-6 py-3 bg-white/10 backdrop-blur-xl rounded-full border border-white/20 mb-8 animate-pulse">
              <FaStar className="text-yellow-400" />
              <span className="text-white font-semibold">
                AI-Powered • Real-Time Analysis • Smart Insights
              </span>
              <FaStar className="text-yellow-400" />
            </div>

            <p className="text-2xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed font-light">
              Experience the future of recruitment with our{" "}
              <span className="text-purple-400 font-semibold">
                AI-powered interview platform
              </span>
              . Get real-time behavior analysis, intelligent assessments, and
              data-driven insights that revolutionize how you hire.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row justify-center gap-6 mb-16">
              <button
                onClick={() => navigate("/candidate-login")}
                className="group px-10 py-5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white text-xl font-black rounded-2xl hover:shadow-2xl hover:shadow-blue-500/50 transition-all transform hover:scale-105 relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center justify-center space-x-3">
                  <FaUser className="group-hover:rotate-12 transition-transform" />
                  <span>Candidate Login</span>
                </span>
              </button>

              <button
                onClick={() => navigate("/admin-login")}
                className="group px-10 py-5 bg-gradient-to-r from-orange-600 via-yellow-600 to-orange-600 text-white text-xl font-black rounded-2xl hover:shadow-2xl hover:shadow-orange-500/50 transition-all transform hover:scale-105 relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center justify-center space-x-3">
                  <FaUserTie className="group-hover:rotate-12 transition-transform" />
                  <span>Recruiter/Admin Login</span>
                </span>
              </button>
            </div>

            {/* Login Choice Cards */}
            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-12 border border-white/20 mb-16 shadow-2xl">
              <p className="text-xl text-gray-300 font-semibold mb-8 text-center">
                Choose Your Role
              </p>
              <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
                {/* Candidate Card */}
                <div
                  className="group cursor-pointer"
                  onClick={() => navigate("/candidate-login")}
                >
                  <div className="bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-2xl p-8 border-2 border-blue-400/50 hover:border-blue-300 transition-all transform hover:scale-105">
                    <div className="text-6xl mb-4">👤</div>
                    <h3 className="text-2xl font-bold text-white mb-3">
                      Candidate
                    </h3>
                    <p className="text-gray-300 mb-6">
                      Take interviews, view reports, and track your progress
                    </p>
                    <button className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:shadow-2xl transition-all">
                      Sign In / Register
                    </button>
                  </div>
                </div>

                {/* Recruiter Card */}
                <div
                  className="group cursor-pointer"
                  onClick={() => navigate("/admin-login")}
                >
                  <div className="bg-gradient-to-br from-orange-600/30 to-yellow-600/30 rounded-2xl p-8 border-2 border-orange-400/50 hover:border-orange-300 transition-all transform hover:scale-105">
                    <div className="text-6xl mb-4">👔</div>
                    <h3 className="text-2xl font-bold text-white mb-3">
                      Recruiter
                    </h3>
                    <p className="text-gray-300 mb-6">
                      Manage interviews and analyze candidates
                    </p>
                    <button className="w-full py-3 bg-gradient-to-r from-orange-600 to-yellow-600 text-white font-bold rounded-xl hover:shadow-2xl transition-all">
                      Sign In
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-4xl mx-auto mt-20">
              <div className="text-center">
                <div className="text-5xl font-black bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mb-2">
                  98%
                </div>
                <div className="text-gray-400 font-semibold">Accuracy Rate</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                  24/7
                </div>
                <div className="text-gray-400 font-semibold">Availability</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-black bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2">
                  5min
                </div>
                <div className="text-gray-400 font-semibold">Setup Time</div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h3 className="text-5xl font-black text-white mb-6">
              Powerful Features Built for{" "}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Modern Hiring
              </span>
            </h3>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Everything you need to conduct professional, insightful interviews
              with cutting-edge AI technology
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="group bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 hover:bg-white/20 transition-all transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/30">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <FaMicrophone className="text-3xl text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Voice-Powered Interviews
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Natural conversation with AI using advanced speech-to-text and
                text-to-speech technology for a seamless, human-like interview
                experience.
              </p>
            </div>

            <div className="group bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 hover:bg-white/20 transition-all transform hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/30">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <FaVideo className="text-3xl text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Live Video Analysis
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Real-time behavior tracking with MediaPipe technology. Monitor
                engagement, eye contact, posture, and confidence throughout the
                interview.
              </p>
            </div>

            <div className="group bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 hover:bg-white/20 transition-all transform hover:scale-105 hover:shadow-2xl hover:shadow-green-500/30">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <FaBrain className="text-3xl text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                AI-Powered Evaluation
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Intelligent assessment powered by Google Gemini. Get detailed
                insights on technical skills, communication ability, and
                problem-solving approach.
              </p>
            </div>

            <div className="group bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 hover:bg-white/20 transition-all transform hover:scale-105 hover:shadow-2xl hover:shadow-yellow-500/30">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <FaChartLine className="text-3xl text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Comprehensive Analytics
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Detailed performance reports with scores, feedback, and
                recommendations. Track trends and make data-driven hiring
                decisions.
              </p>
            </div>

            <div className="group bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 hover:bg-white/20 transition-all transform hover:scale-105 hover:shadow-2xl hover:shadow-pink-500/30">
              <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-red-500 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <FaUserTie className="text-3xl text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Candidate Portal
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Track your interviews, revisit detailed reports, and explore job
                recommendations matched to your profile — all in one place.
              </p>
            </div>

            <div className="group bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 hover:bg-white/20 transition-all transform hover:scale-105 hover:shadow-2xl hover:shadow-indigo-500/30">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform">
                <FaShieldAlt className="text-3xl text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                Secure & Private
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Enterprise-grade security with encrypted data storage. Video
                analysis runs locally in the browser for maximum privacy
                protection.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h3 className="text-5xl font-black text-white mb-6">
              Simple{" "}
              <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                4-Step
              </span>{" "}
              Process
            </h3>
            <p className="text-xl text-gray-400">
              Get started in minutes with our streamlined interview flow
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: 1,
                title: "Enter Details",
                desc: "Provide your name, email, and job role",
                icon: FaCheckCircle,
                color: "from-purple-500 to-pink-500",
              },
              {
                step: 2,
                title: "Start Interview",
                desc: "AI asks relevant questions for your role",
                icon: FaRocket,
                color: "from-blue-500 to-cyan-500",
              },
              {
                step: 3,
                title: "Answer Questions",
                desc: "Respond via voice or text",
                icon: FaMicrophone,
                color: "from-green-500 to-emerald-500",
              },
              {
                step: 4,
                title: "Get Report",
                desc: "Receive detailed performance analysis",
                icon: FaChartLine,
                color: "from-yellow-500 to-orange-500",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative group">
                  <div
                    className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity blur-xl"
                    style={{
                      background: `linear-gradient(to bottom right, var(--tw-gradient-stops))`,
                    }}
                  ></div>
                  <div className="relative bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 hover:border-white/40 transition-all">
                    <div
                      className={`w-20 h-20 bg-gradient-to-br ${item.color} rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl`}
                    >
                      <span className="text-3xl font-black text-white">
                        {item.step}
                      </span>
                    </div>
                    <div className="mb-4">
                      <Icon className="text-4xl text-white mx-auto" />
                    </div>
                    <h4 className="text-xl font-bold text-white mb-3">
                      {item.title}
                    </h4>
                    <p className="text-gray-300">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA Section */}
        <section className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
          <div className="bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 rounded-3xl p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
            <div className="relative z-10">
              <h3 className="text-5xl font-black text-white mb-6">
                Ready to Transform Your Hiring?
              </h3>
              <p className="text-2xl text-white/90 mb-10 max-w-3xl mx-auto">
                Join thousands of companies using AI to find the perfect
                candidates faster and more efficiently.
              </p>
              <button
                onClick={() => navigate("/interview")}
                className="px-12 py-6 bg-white text-purple-600 text-xl font-black rounded-2xl hover:shadow-2xl hover:shadow-white/50 transition-all transform hover:scale-110"
              >
                🚀 Start Your First Interview Free
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-black/50 backdrop-blur-xl border-t border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <Logo size="default" />
              <div>
                <h4 className="text-xl font-bold text-white">
                  IntelliHire-AI
                </h4>
                <p className="text-gray-400 text-sm">
                  Next-Gen Hiring Platform
                </p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-gray-400">
                &copy; 2026 IntelliHire-AI. All rights reserved.
              </p>
              <p className="text-gray-500 text-sm mt-1">
                Developer - Ujjawal Mittal CSE_AI&ML 4th year student
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
