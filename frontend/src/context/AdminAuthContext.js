import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api";

const AdminAuthContext = createContext();

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return context;
};

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if admin is already logged in
    const token = localStorage.getItem("adminToken");
    const storedAdmin = localStorage.getItem("admin");

    if (token && storedAdmin) {
      setAdmin(JSON.parse(storedAdmin));
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/admin-login", { email, password });

      if (response.data.success) {
        const { admin: adminInfo, token } = response.data.data;
        localStorage.setItem("adminToken", token);
        localStorage.setItem("admin", JSON.stringify(adminInfo));
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setAdmin(adminInfo);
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
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    delete api.defaults.headers.common["Authorization"];
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};
