import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Keep guest access scoped to this tab and this interview.
function interviewHeaders(id) {
  const guest = sessionStorage.getItem("guest:" + id);
  return guest ? { Authorization: "Bearer " + guest } : {};
}

export const interviewAPI = {
  // Start Interview
  start: async (data) => {
    const response = await api.post("/interview/start", data);
    const { interviewId, guestToken } = response.data.data;
    if (guestToken) sessionStorage.setItem("guest:" + interviewId, guestToken);
    return response;
  },

  // Submit Answer (supports both text and FormData)
  submitAnswer: (interviewId, data) => {
    const isFormData = data instanceof FormData;

    return api.post(`/interview/${interviewId}/answer`, data, {
      headers: { ...interviewHeaders(interviewId), "Content-Type": isFormData ? "multipart/form-data" : "application/json" },
    });
  },

  // Get Report
  getReport: (interviewId) =>
    api.get(`/interview/${interviewId}/report`, { headers: interviewHeaders(interviewId) }),

  // Get Interview Status
  getStatus: (interviewId) =>
    api.get(`/interview/${interviewId}/status`, { headers: interviewHeaders(interviewId) }),
  getSession: (interviewId) => api.get(`/interview/session/${interviewId}`),
};

export const candidateAPI = {
  getByEmail: (email) =>
    api.get(`/candidate/email/${email}`),

  getInterviews: (candidateId) =>
    api.get(`/interview/candidate/${candidateId}/reports`),
};

export default api;