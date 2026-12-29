import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { CandidateAuthProvider } from "./context/CandidateAuthContext";
import { AdminAuthProvider } from "./context/AdminAuthContext";

// Pages
import CandidateInterview from "./pages/CandidateInterview";
import InterviewReport from "./pages/InterviewReport";
import LandingPage from "./pages/LandingPage";
import CandidateLogin from "./pages/CandidateLogin";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

// Candidate Portal Pages
import CandidateProfile from "./pages/candidate/CandidateProfile";
import CandidateReports from "./pages/candidate/CandidateReports";
import CandidateDashboard from "./pages/candidate/CandidateDashboard";

function App() {
  return (
    <AdminAuthProvider>
      <CandidateAuthProvider>
        <Router>
          <div className="App">
            <Toaster position="top-right" />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/interview" element={<CandidateInterview />} />
              <Route
                path="/interview/:interviewId/report"
                element={<InterviewReport />}
              />

              {/* Candidate Auth Routes */}
              <Route path="/candidate-login" element={<CandidateLogin />} />

              {/* Admin Auth Routes */}
              <Route path="/admin-login" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />

              {/* Candidate Portal Routes (no login required) */}
              <Route path="/candidate/profile" element={<CandidateProfile />} />
              <Route path="/candidate/reports" element={<CandidateReports />} />
              <Route path="/candidate/dashboard" element={<CandidateDashboard />} />

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </Router>
      </CandidateAuthProvider>
    </AdminAuthProvider>
  );
}

export default App;
