import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaEnvelope, FaLock, FaSignInAlt, FaArrowLeft } from "react-icons/fa";
import { useAdminAuth } from "../context/AdminAuthContext";
import Logo from "../components/Logo";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    const result = await login(email, password);
    setIsLoading(false);

    if (result.success) {
      toast.success("Login successful!");
      navigate("/admin/dashboard");
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-orange-800 to-orange-700 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Back Button */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 flex items-center space-x-2 text-white hover:text-orange-100 transition-all z-50"
      >
        <FaArrowLeft />
        <span>Back</span>
      </button>

      {/* Login Container */}
      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-block mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-2xl blur-lg opacity-75"></div>
              <div className="relative bg-gradient-to-br from-orange-500 to-yellow-500 p-4 rounded-2xl">
                <Logo size="default" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl font-black text-white mb-2">
            Recruiter Portal
          </h1>
          <p className="text-orange-100 font-medium">
            Manage interviews and candidates
          </p>
        </div>

        {/* Login Form */}
        <form
          onSubmit={handleLogin}
          className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border-2 border-orange-300/50 space-y-6"
        >
          {/* Email Input */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-3 flex items-center space-x-2">
              <FaEnvelope className="text-orange-600" />
              <span>Email Address</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@company.com"
              className="w-full px-5 py-3 border-2 border-orange-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-orange-500 text-gray-900 font-medium transition-all"
            />
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-3 flex items-center space-x-2">
              <FaLock className="text-orange-600" />
              <span>Password</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-5 py-3 border-2 border-orange-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-orange-500 text-gray-900 font-medium transition-all"
            />
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex justify-between items-center text-sm">
            <label className="flex items-center space-x-2 text-gray-700 cursor-pointer hover:text-orange-600 transition-all">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-orange-300 text-orange-600 focus:ring-orange-500"
              />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              onClick={() => toast("Password reset is not configured for this demo.")}
              className="text-orange-600 hover:text-orange-700 font-semibold transition-all"
            >
              Forgot Password?
            </button>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="mx-auto flex w-full max-w-sm items-center justify-center space-x-3 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 py-4 text-lg font-black text-white transition-all hover:shadow-2xl hover:shadow-orange-500/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaSignInAlt />
            <span>{isLoading ? "Logging in..." : "Sign In"}</span>
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-orange-100 text-sm mt-8">
          Not an admin?{" "}
          <button
            onClick={() => navigate("/candidate-login")}
            className="font-bold text-white hover:text-orange-100 transition-all underline"
          >
            Login as Candidate
          </button>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
