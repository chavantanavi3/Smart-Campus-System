// backend/src/routes/admin.routes.js

const express = require("express");
const router = express.Router();

const {
  protect,
  authorize,
  authorizeCollege,
} = require("../middleware/auth.middleware");

const {
  getDashboardStats,
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getTeachers,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getParents,
  createParent,
  updateParent,
  deleteParent,
  getClasses,
  createClass,
  assignTeacherToClass,
  getMessMenu,
  updateMessMenu,
  getSOSAlerts,
  resolveSOSAlert,
  getPaymentAnalytics,
  getAllFeedback,
  updateFeedback,
  getAllPolls,
  createPoll,
  updatePoll,
  deletePoll,
  getAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  getNotices,
  createNotice,
  getEvents,
  createEvent,
} = require("../controllers/admin.controller");

// 🔐 Apply authentication ONCE for all routes
router.use(protect, authorize("admin", "super_admin"));
router.use(authorizeCollege);

// ================= ADMIN MANAGEMENT =================
router.route("/admins").get(getAdmins).post(createAdmin);

router.route("/admins/:id").put(updateAdmin).delete(deleteAdmin);

// ================= DASHBOARD =================
router.get("/dashboard", getDashboardStats);

// ================= STUDENTS =================
router.route("/students").get(getStudents).post(createStudent);

router.route("/students/:id").put(updateStudent).delete(deleteStudent);

// ================= TEACHERS =================
router.route("/teachers").get(getTeachers).post(createTeacher);

router.route("/teachers/:id").put(updateTeacher).delete(deleteTeacher);

// ================= PARENTS =================
router.route("/parents").get(getParents).post(createParent);

router.route("/parents/:id").put(updateParent).delete(deleteParent);

// ================= CLASSES =================
router.route("/classes").get(getClasses).post(createClass);

router.post("/assign-teacher", assignTeacherToClass);

// ================= NOTICES =================
router.route("/notices").get(getNotices).post(createNotice);

// ================= EVENTS =================
router.route("/events").get(getEvents).post(createEvent);

// ================= MESS =================
router.route("/mess-menu/:day").get(getMessMenu).put(updateMessMenu);

// ================= SOS =================
router.get("/sos-alerts", getSOSAlerts);
router.put("/sos-alerts/:id/resolve", resolveSOSAlert);

// ================= PAYMENTS =================
router.get("/payments/analytics", getPaymentAnalytics);

// ================= FEEDBACK =================
router.route("/feedback").get(getAllFeedback);

router.route("/feedback/:id").put(updateFeedback);

// ================= POLLS =================
router.route("/polls").get(getAllPolls).post(createPoll);

router.route("/polls/:id").put(updatePoll).delete(deletePoll);

module.exports = router;
