import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaEnvelope, FaLock, FaSignInAlt, FaArrowLeft, FaUserPlus } from "react-icons/fa";
import { useCandidateAuth } from "../context/CandidateAuthContext";
import Logo from "../components/Logo";

const CandidateLogin = () => {
  const navigate = useNavigate();
  const { login, register } = useCandidateAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
  });
  const [existingAccount, setExistingAccount] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    if (e.target.name === "email") setExistingAccount(false);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    const result = await login(formData.email, formData.password);
    setIsLoading(false);

    if (result.success) {
      toast.success("Login successful!");
      navigate("/candidate/dashboard");
    } else {
      toast.error(result.message);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }
    if (!acceptedTerms) {
      toast.error("Please accept the Terms and Conditions");
      return;
    }

    setIsLoading(true);
    const result = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
    });
    setIsLoading(false);

    if (result.success) {
      toast.success("Registration successful!");
      navigate("/candidate/dashboard");
    } else {
      if (result.status === 409) {
        setFormData(prev => ({ ...prev, password: "" }));
        setExistingAccount(true);
        setIsLogin(true);
        setAcceptedTerms(false);
      } else {
        toast.error(result.message || "Registration failed");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      {/* Back Button */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 flex items-center space-x-2 text-white hover:text-purple-200 transition-all z-50"
      >
        <FaArrowLeft />
        <span>Back</span>
      </button>

      {/* Login/Register Container */}
      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-block mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl blur-lg opacity-75"></div>
              <div className="relative bg-gradient-to-br from-blue-500 to-purple-500 p-4 rounded-2xl">
                <Logo size="default" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl font-black text-white mb-2">
            {isLogin ? "Welcome Back" : "Join Now"}
          </h1>
          <p className="text-blue-100 font-medium">
            {isLogin ? "Continue your interview journey" : "Start your interview journey"}
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={isLogin ? handleLogin : handleRegister}
          className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border-2 border-blue-300/50 space-y-6"
        >
          {existingAccount && (
            <p role="status" className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900">
              This email is already registered. Enter your existing password to sign in.
            </p>
          )}
          {/* Name Input (Register Only) */}
          {!isLogin && (
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-3 flex items-center space-x-2">
                <FaUserPlus className="text-blue-600" />
                <span>Full Name</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="John Doe"
                className="w-full px-5 py-3 border-2 border-blue-300 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-500 text-gray-900 font-medium transition-all"
              />
            </div>
          )}

          {/* Email Input */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-3 flex items-center space-x-2">
              <FaEnvelope className="text-blue-600" />
              <span>Email Address</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="you@example.com"
              className="w-full px-5 py-3 border-2 border-blue-300 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-500 text-gray-900 font-medium transition-all"
            />
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-3 flex items-center space-x-2">
              <FaLock className="text-blue-600" />
              <span>Password</span>
            </label>
            <input
              type="password"
              name="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              minLength={isLogin ? undefined : 8}
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
              className="w-full px-5 py-3 border-2 border-blue-300 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-500 text-gray-900 font-medium transition-all"
            />
          </div>

          {!isLogin && <p className="text-sm text-gray-600">Use at least 8 characters for your password.</p>}
          {/* Remember Me (Login) / Terms (Register) */}
          {isLogin ? (
            <div className="flex justify-between items-center text-sm">
              <label className="flex items-center space-x-2 text-gray-700 cursor-pointer hover:text-blue-600 transition-all">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-blue-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => toast("Password reset is not configured for this demo.")}
                className="text-blue-600 hover:text-blue-700 font-semibold transition-all"
              >
                Forgot Password?
              </button>
            </div>
          ) : (
            <label className="flex items-center space-x-2 text-gray-700">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="w-4 h-4 rounded border-blue-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm">
                I agree to the Terms and Conditions
              </span>
            </label>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="mx-auto flex w-full max-w-sm items-center justify-center space-x-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-4 text-lg font-black text-white transition-all hover:shadow-2xl hover:shadow-blue-500/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaSignInAlt />
            <span>
              {isLoading
                ? "Please wait..."
                : isLogin
                ? "Sign In"
                : "Create Account"}
            </span>
          </button>

          {/* Toggle Login/Register */}
          <div className="text-center pt-4 border-t-2 border-gray-200">
            <p className="text-gray-600 text-sm">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setExistingAccount(false);
                  setIsLogin(!isLogin);
                }}
                className="font-bold text-blue-600 hover:text-blue-700 transition-all"
              >
                {isLogin ? "Register Now" : "Sign In"}
              </button>
            </p>
          </div>
        </form>

        {/* Footer */}
        <p className="text-center text-blue-100 text-sm mt-8">
          An admin?{" "}
          <button
            onClick={() => navigate("/admin-login")}
            className="font-bold text-white hover:text-blue-100 transition-all underline"
          >
            Login as Recruiter
          </button>
        </p>
      </div>
    </div>
  );
};

export default CandidateLogin;
