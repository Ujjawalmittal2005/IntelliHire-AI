import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const interviewAPI = {
  // Start Interview
  start: (data) => api.post("/interview/start", data),

  // Submit Answer (supports both text and FormData)
  submitAnswer: (interviewId, data) => {
    const isFormData = data instanceof FormData;

    return api.post(`/interview/${interviewId}/answer`, data, {
      headers: isFormData
        ? {
            "Content-Type": "multipart/form-data",
          }
        : {
            "Content-Type": "application/json",
          },
    });
  },

  // Get Report
  getReport: (interviewId) =>
    api.get(`/interview/${interviewId}/report`),

  // Get Interview Status
  getStatus: (interviewId) =>
    api.get(`/interview/${interviewId}/status`),
  getSession: (interviewId) => api.get(`/interview/session/${interviewId}`),
};

export const candidateAPI = {
  getByEmail: (email) =>
    api.get(`/candidate/email/${email}`),

  getInterviews: (candidateId) =>
    api.get(`/interview/candidate/${candidateId}/reports`),
};

export default api;