import axios from "axios";

// Axios instance
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// ================= AUTH APIs =================
export const authAPI = {
  login: (data) => API.post("/auth/login", data),
  register: (data) => API.post("/auth/register", data),
  googleLogin: (data) => API.post("/auth/google", data),
  githubLogin: (data) => API.post("/auth/github", data),
  forgotPassword: (data) => API.post("/auth/forgot-password", data),
  resetPassword: (token, data) =>
    API.put(`/auth/reset-password/${token}`, data),
  getProfile: () => API.get("/auth/profile"),
  updateProfile: (data) => API.put("/auth/profile", data),
  uploadPhoto: (data) =>
    API.post("/auth/upload-photo", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

// ================= COMMON APIs =================
export const commonAPI = {
  getNotices: () => API.get("/notices"),
  getEventsPreview: () => API.get("/events/preview"),
  getHighlights: () => API.get("/highlights"),
  getPolls: () => API.get("/polls"),
  votePoll: (id, data) => API.post(`/polls/${id}/vote`, data),
};

// ================= ADMIN APIs =================
export const adminAPI = {
  // Dashboard
  getDashboardStats: () => API.get("/admin/dashboard"),

  // Students
  getStudents: (params) => API.get("/admin/students", { params }),
  createStudent: (data) => API.post("/admin/students", data),
  updateStudent: (id, data) => API.put(`/admin/students/${id}`, data),
  deleteStudent: (id) => API.delete(`/admin/students/${id}`),

  // Teachers
  getTeachers: (params) => API.get("/admin/teachers", { params }),
  createTeacher: (data) => API.post("/admin/teachers", data),
  updateTeacher: (id, data) => API.put(`/admin/teachers/${id}`, data),
  deleteTeacher: (id) => API.delete(`/admin/teachers/${id}`),

  // Parents
  getParents: (params) => API.get("/admin/parents", { params }),
  createParent: (data) => API.post("/admin/parents", data),
  updateParent: (id, data) => API.put(`/admin/parents/${id}`, data),
  deleteParent: (id) => API.delete(`/admin/parents/${id}`),

  // Classes
  getClasses: (params) => API.get("/admin/classes", { params }),
  createClass: (data) => API.post("/admin/classes", data),
  assignTeacher: (data) => API.post("/admin/assign-teacher", data),

  // Mess Menu
  getMessMenu: (day) => API.get(`/admin/mess-menu/${day}`),
  updateMessMenu: (day, data) => API.put(`/admin/mess-menu/${day}`, data),

  // SOS Alerts
  getSOSAlerts: (params) => API.get("/admin/sos-alerts", { params }),
  resolveSOS: (id) => API.put(`/admin/sos-alerts/${id}/resolve`),

  // Payments
  getPaymentAnalytics: () => API.get("/admin/payments/analytics"),

  // Feedback
  getFeedback: (params) => API.get("/admin/feedback", { params }),
  updateFeedback: (id, data) => API.put(`/admin/feedback/${id}`, data),

  // Polls
  getPolls: (params) => API.get("/admin/polls", { params }),
  createPoll: (data) => API.post("/admin/polls", data),
  updatePoll: (id, data) => API.put(`/admin/polls/${id}`, data),
  deletePoll: (id) => API.delete(`/admin/polls/${id}`),

  // Admin Management
  getAdmins: () => API.get("/admin/admins"),
  createAdmin: (data) => API.post("/admin/admins", data),
  updateAdmin: (id, data) => API.put(`/admin/admins/${id}`, data),
  deleteAdmin: (id) => API.delete(`/admin/admins/${id}`),
};

// ================= TEACHER APIs =================
export const teacherAPI = {
  getDashboard: () => API.get("/teacher/dashboard"),
  getClasses: () => API.get("/teacher/classes"),
  getClassDetails: (id) => API.get(`/teacher/classes/${id}`),
  markAttendance: (data) => API.post("/teacher/attendance", data),
  getClassAttendance: (classId, params) =>
    API.get(`/teacher/attendance/${classId}`, { params }),
  getAssignments: (params) => API.get("/teacher/assignments", { params }),
  createAssignment: (data) => API.post("/teacher/assignments", data),
  getAssignmentDetails: (id) => API.get(`/teacher/assignments/${id}`),
  gradeAssignment: (assignmentId, submissionId, data) =>
    API.put(`/teacher/assignments/${assignmentId}/grade/${submissionId}`, data),
  updateAssignment: (id, data) => API.put(`/teacher/assignments/${id}`, data),
  deleteAssignment: (id) => API.delete(`/teacher/assignments/${id}`),
  submitLeave: (data) => API.post("/teacher/leave", data),
  getSchedule: () => API.get("/teacher/schedule"),
  getProfile: () => API.get("/teacher/profile"),
  updateProfile: (data) => API.put("/teacher/profile", data),
};

// ================= STUDENT APIs =================
export const studentAPI = {
  getDashboard: () => API.get("/student/dashboard"),
  getProfile: () => API.get("/student/profile"),
  updateProfile: (data) => API.put("/student/profile", data),
  getAttendance: (params) => API.get("/student/attendance", { params }),
  getAssignments: () => API.get("/student/assignments"),
  submitAssignment: (id, data) =>
    API.post(`/student/assignments/${id}/submit`, data),
  getMarks: () => API.get("/student/marks"),
  getEvents: () => API.get("/student/events"),
  registerEvent: (id) => API.post(`/student/events/${id}/register`),
  createMessOrder: (data) => API.post("/student/mess/order", data),
  getMessOrders: (params) => API.get("/student/mess/orders", { params }),
  cancelMessOrder: (id) => API.put(`/student/mess/orders/${id}/cancel`),
  makePayment: (data) => API.post("/student/payments", data),
  getPayments: (params) => API.get("/student/payments", { params }),
  getReceipt: (id) => API.get(`/student/payments/${id}/receipt`),
  triggerSOS: (data) => API.post("/student/sos", data),
  updateLocation: (data) => API.post("/student/location", data),
  getPoints: () => API.get("/student/points"),
  chatbot: (data) => API.post("/student/chatbot", data),
};

// ================= PARENT APIs =================
export const parentAPI = {
  getDashboard: () => API.get("/parent/dashboard"),
  getNotifications: () => API.get("/parent/notifications"),
  getChildAttendance: (childId, params) =>
    API.get(`/parent/attendance/${childId}`, { params }),
  getChildMarks: (childId) => API.get(`/parent/marks/${childId}`),
  getChildAssignments: (childId) => API.get(`/parent/assignments/${childId}`),
  getChildFees: (childId) => API.get(`/parent/fees/${childId}`),
  submitFeedback: (data) => API.post("/parent/feedback", data),
};

// Super Admin APIs
export const superAdminAPI = {
  getDashboardStats: () => API.get("/super-admin/dashboard"),
  getColleges: () => API.get("/super-admin/colleges"),
  getRecentActivities: () => API.get("/super-admin/activities"),
  getCollegeAdmins: () => API.get("/super-admin/college-admins"),
  createCollegeAdmin: (data) =>
    API.post("/super-admin/create-college-admin", data),
  getCollegeDetails: (collegeName) =>
    API.get(`/super-admin/colleges/${collegeName}`),
  getSystemReports: (params) => API.get("/super-admin/reports", { params }),
  getSOSAlerts: () => API.get("/super-admin/sos-alerts"),
  resolveSOS: (id) => API.put(`/super-admin/sos-alerts/${id}/resolve`),
};
