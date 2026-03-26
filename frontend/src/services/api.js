// frontend/src/services/api.js
import axios from "axios";

const derivedApiUrl =
  typeof window !== "undefined"
    ? `http://${window.location.hostname}:5000/api`
    : "http://localhost:5000/api";
const baseApiUrl = import.meta.env.VITE_API_URL || derivedApiUrl;
const apiOrigin = baseApiUrl.replace(/\/api\/?$/, "");
const uploadsOrigin =
  typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:5000`
    : apiOrigin;

// ================= AXIOS INSTANCE =================
const API = axios.create({
  baseURL: baseApiUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const resolveAssetUrl = (value) => {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      if (parsed.pathname.startsWith("/uploads/")) {
        return `${uploadsOrigin}${parsed.pathname}`;
      }
    } catch (_error) {
      return value;
    }
    return value;
  }
  if (value.startsWith("/uploads/")) return `${uploadsOrigin}${value}`;
  if (value.startsWith("uploads/")) return `${uploadsOrigin}/${value}`;
  return value;
};

// Request interceptor - add token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    // don't automatically redirect when the failure comes from login/register
    // otherwise a simple invalid password will bounce the user to the
    // superadmin login page and make it look like "login isn't working".
    if (
      status === 401 &&
      !requestUrl.includes("/auth/login") &&
      !requestUrl.includes("/auth/google") &&
      !requestUrl.includes("/auth/github")
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/superadmin-login";
    }
    return Promise.reject(error);
  }
);

// ================= AUTH APIs =================
export const authAPI = {
  register: (data) => API.post("/auth/register", data),
  login: (data) => API.post("/auth/login", data),
  verifyToken: (token) => API.get(`/auth/verify-token?token=${encodeURIComponent(token)}`),
  activateAccount: (data) => API.post("/auth/activate-account", data),
  googleLogin: (data) => API.post("/auth/google", data),
  githubLogin: (data) => API.post("/auth/github", data),
  forgotPassword: (data) => API.post("/auth/forgot-password", data),
  resetPassword: (token, data) => API.put(`/auth/reset-password/${token}`, data),
  getProfile: () => API.get("/auth/profile"),
  updateProfile: (data) => API.put("/auth/profile", data),
  uploadPhoto: (data) =>
    API.post("/auth/upload-photo", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getMe: () => API.get("/auth/me"),
  logout: () => API.post("/auth/logout"),
  changePassword: (data) => API.put("/auth/change-password", data),
};

// ================= COMMON APIs =================
export const commonAPI = {
  getNotices: () => API.get("/notices"),
  getEventsPreview: () => API.get("/events/preview"),
  getHighlights: () => API.get("/highlights"),
  getPolls: (params) => API.get("/polls", { params }),
  votePoll: (id, data) => API.post(`/polls/${id}/vote`, data),
  triggerSOS: (data) => API.post("/sos", data),
  chatbot: (data) => API.post("/chatbot", data),
  submitDemoRequest: (data) => API.post("/public/demo-request", data),
};

// ================= ADMIN APIs =================
export const adminAPI = {
  getDashboardStats: () => API.get("/admin/dashboard"),
  getBranches: (params) => API.get("/admin/branches", { params }),
  createBranch: (data) => API.post("/admin/branches", data),
  inviteUser: (data) => API.post("/admin/invite-user", data),
  inviteUsersBulk: (formData) =>
    API.post("/admin/invite-users-bulk", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getStudents: (params) => API.get("/admin/students", { params }),
  createStudent: (data) => API.post("/admin/students", data),
  updateStudent: (id, data) => API.put(`/admin/students/${id}`, data),
  deleteStudent: (id) => API.delete(`/admin/students/${id}`),

  getTeachers: (params) => API.get("/admin/teachers", { params }),
  createTeacher: (data) => API.post("/admin/teachers", data),
  updateTeacher: (id, data) => API.put(`/admin/teachers/${id}`, data),
  deleteTeacher: (id) => API.delete(`/admin/teachers/${id}`),

  getParents: (params) => API.get("/admin/parents", { params }),
  createParent: (data) => API.post("/admin/parents", data),
  updateParent: (id, data) => API.put(`/admin/parents/${id}`, data),
  deleteParent: (id) => API.delete(`/admin/parents/${id}`),

  getClasses: (params) => API.get("/admin/classes", { params }),
  createClass: (data) => API.post("/admin/classes", data),
  deleteClass: (id) => API.delete(`/admin/classes/${id}`),
  assignTeacher: (data) => API.post("/admin/assign-teacher", data),

  getNotices: () => API.get("/admin/notices"),
  createNotice: (data) => API.post("/admin/notices", data),
  updateNotice: (id, data) => API.put(`/admin/notices/${id}`, data),
  deleteNotice: (id) => API.delete(`/admin/notices/${id}`),

  getEvents: () => API.get("/admin/events"),
  createEvent: (data) => API.post("/admin/events", data),
  updateEvent: (id, data) => API.put(`/admin/events/${id}`, data),
  deleteEvent: (id) => API.delete(`/admin/events/${id}`),
  uploadEventImage: (formData) =>
    API.post("/admin/events/upload-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  getMessMenu: (day) => API.get(`/admin/mess-menu/${day}`),
  updateMessMenu: (day, data) => API.put(`/admin/mess-menu/${day}`, data),

  getSOSAlerts: (params) => API.get("/admin/sos-alerts", { params }),
  resolveSOS: (id) => API.put(`/admin/sos-alerts/${id}/resolve`),

  getPaymentAnalytics: () => API.get("/admin/payments/analytics"),

  getFeedback: (params) => API.get("/admin/feedback", { params }),
  updateFeedback: (id, data) => API.put(`/admin/feedback/${id}`, data),

  getPolls: (params) => API.get("/admin/polls", { params }),
  createPoll: (data) => API.post("/admin/polls", data),
  updatePoll: (id, data) => API.put(`/admin/polls/${id}`, data),
  deletePoll: (id) => API.delete(`/admin/polls/${id}`),

  getAdmins: () => API.get("/admin/admins"),
  createAdmin: (data) => API.post("/admin/admins", data),
  updateAdmin: (id, data) => API.put(`/admin/admins/${id}`, data),
  deleteAdmin: (id) => API.delete(`/admin/admins/${id}`),
  getFees: () => API.get("/admin/fees"),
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
  getFees: () => API.get("/teacher/fees"),
  getComplaints: (params) => API.get("/teacher/complaints", { params }),
  updateComplaintStatus: (id, data) => API.put(`/teacher/complaints/${id}/status`, data),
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
  getMessMenu: (day) => API.get(`/student/mess-menu/${encodeURIComponent(day)}`),
  createMessOrder: (data) => API.post("/student/mess/order", data),
  getMessOrders: (params) => API.get("/student/mess/orders", { params }),
  cancelMessOrder: (id) => API.put(`/student/mess/orders/${id}/cancel`),
  makePayment: (data) => API.post("/student/payments", data),
  createPaymentOrder: (data) => API.post("/student/payments/create-order", data),
  verifyPayment: (data) => API.post("/student/payments/verify", data),
  markPaymentFailed: (data) => API.post("/student/payments/failed", data),
  getPayments: (params) => API.get("/student/payments", { params }),
  getReceipt: (id) => API.get(`/student/payments/${id}/receipt`),
  getFees: () => API.get("/student/fees"),
  triggerSOS: (data) => API.post("/student/sos", data),
  updateLocation: (data) => API.post("/student/location", data),
  getPoints: () => API.get("/student/points"),
  chatbot: (data) => API.post("/student/chatbot", data),
  createComplaint: (data) => API.post("/student/complaints", data),
  getComplaints: () => API.get("/student/complaints"),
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

// ================= SUPERADMIN APIs =================
export const superAdminAPI = {
  getDashboardStats: () => API.get("/superadmin/dashboard"),
  getColleges: (params) => API.get("/superadmin/colleges", { params }),
  getCollege: (id) => API.get(`/superadmin/colleges/${id}`),
  createCollege: (data) => API.post("/superadmin/colleges", data),
  updateCollege: (id, data) => API.put(`/superadmin/colleges/${id}`, data),
  deleteCollege: (id) => API.delete(`/superadmin/colleges/${id}`),

  getAllUsers: (params) => API.get("/superadmin/users", { params }),
  
  getAllAdmins: (params) => API.get("/superadmin/admins", { params }),
  createAdmin: (data) => API.post("/superadmin/admins", data),
  deleteAdmin: (id) => API.delete(`/superadmin/admins/${id}`),

  getApprovalRequests: (params) =>
    API.get("/superadmin/approval-requests", { params }),
  approveRequest: (id) => API.put(`/superadmin/approval-requests/${id}/approve`),
  rejectRequest: (id, data) =>
    API.put(`/superadmin/approval-requests/${id}/reject`, data),

  getSubscriptionPlans: () => API.get("/superadmin/subscription-plans"),
  createSubscriptionPlan: (data) => API.post("/superadmin/subscription-plans", data),
  updateSubscriptionPlan: (id, data) =>
    API.put(`/superadmin/subscription-plans/${id}`, data),
  deleteSubscriptionPlan: (id) => API.delete(`/superadmin/subscription-plans/${id}`),
  assignPlanToCollege: (id, data) =>
    API.put(`/superadmin/colleges/${id}/assign-plan`, data),

  getSettings: () => API.get("/superadmin/settings"),
  updateSettings: (data) => API.put("/superadmin/settings", data),
};

// ================= BRANCH ADMIN APIs =================
export const branchAPI = {
  getDashboardStats: () => API.get("/branch/dashboard"),
  getUsers: (params) => API.get("/branch/users", { params }),
  getInvitations: () => API.get("/branch/invitations"),
  getClasses: () => API.get("/branch/classes"),
  createClass: (data) => API.post("/branch/classes", data),
  updateClass: (id, data) => API.put(`/branch/classes/${id}`, data),
  deleteClass: (id) => API.delete(`/branch/classes/${id}`),
  addStudentsToClass: (classId, data) => API.post(`/branch/classes/${classId}/students`, data),
  removeStudentFromClass: (classId, studentId) => API.delete(`/branch/classes/${classId}/students/${studentId}`),
  assignTeacherToClassOrSubject: (teacherId, data) => API.put(`/branch/teachers/${teacherId}/assignment`, data),
  assignStudentToClass: (studentId, data) => API.put(`/branch/students/${studentId}/class`, data),
  getAttendanceRecords: (params) => API.get("/branch/attendance", { params }),
  getAttendanceReport: (params) => API.get("/branch/attendance/report", { params }),
  editAttendanceRecord: (id, data) => API.put(`/branch/attendance/${id}`, data),
  getSubjects: () => API.get("/branch/subjects"),
  createSubject: (data) => API.post("/branch/subjects", data),
  updateSubject: (subjectId, data) => API.put(`/branch/subjects/${subjectId}`, data),
  deleteSubject: (subjectId) => API.delete(`/branch/subjects/${subjectId}`),
  linkSubjectToClassAndTeacher: (subjectId, data) => API.post(`/branch/subjects/${subjectId}/link`, data),
  getFees: () => API.get("/branch/fees"),
  createFee: (data) => API.post("/branch/fees", data),
  deleteFee: (id) => API.delete(`/branch/fees/${id}`),
  getMessMenu: (day) => API.get(`/branch/mess-menu/${encodeURIComponent(day)}`),
  updateMessMenu: (day, data) => API.put(`/branch/mess-menu/${encodeURIComponent(day)}`, data),
  inviteUser: (data) => API.post("/branch/invite-user", data),
  inviteBulk: (formData) =>
    API.post("/branch/invite-bulk", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getComplaints: (params) => API.get("/branch/complaints", { params }),
  updateComplaintStatus: (id, data) => API.put(`/branch/complaints/${id}/status`, data),
};

export default API;
