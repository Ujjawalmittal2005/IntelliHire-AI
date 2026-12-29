import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api";

const CandidateAuthContext = createContext();

export const useCandidateAuth = () => {
  const context = useContext(CandidateAuthContext);
  if (!context) {
    throw new Error(
      "useCandidateAuth must be used within CandidateAuthProvider"
    );
  }
  return context;
};

export const CandidateAuthProvider = ({ children }) => {
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if candidate is already logged in
    const token = localStorage.getItem("candidateToken");
    const storedCandidate = localStorage.getItem("candidate");

    if (token && storedCandidate) {
      setCandidate(JSON.parse(storedCandidate));
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const register = async (candidateData) => {
    try {
      const response = await api.post("/candidate/register", candidateData);

      if (response.data.success) {
        const { candidate: candidateInfo, token } = response.data.data;
        localStorage.setItem("candidateToken", token);
        localStorage.setItem("candidate", JSON.stringify(candidateInfo));
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setCandidate(candidateInfo);
        return { success: true };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      return {
        success: false,
        status: error.response?.status,
        message: error.response?.data?.message || "Registration failed. Check your connection and retry.",
      };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post("/candidate/login", { email, password });

      if (response.data.success) {
        const { candidate: candidateInfo, token } = response.data.data;
        localStorage.setItem("candidateToken", token);
        localStorage.setItem("candidate", JSON.stringify(candidateInfo));
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setCandidate(candidateInfo);
        return { success: true };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("candidateToken");
    localStorage.removeItem("candidate");
    delete api.defaults.headers.common["Authorization"];
    setCandidate(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put("/candidate/profile", profileData);

      if (response.data.success) {
        const updatedCandidate = response.data.data.candidate;
        localStorage.setItem("candidate", JSON.stringify(updatedCandidate));
        setCandidate(updatedCandidate);
        return { success: true };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Profile update failed",
      };
    }
  };

  const value = {
    candidate,
    loading,
    register,
    login,
    logout,
    updateProfile,
    isAuthenticated: !!candidate,
  };

  return (
    <CandidateAuthContext.Provider value={value}>
      {children}
    </CandidateAuthContext.Provider>
  );
};
