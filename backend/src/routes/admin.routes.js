// backend/src/routes/admin.routes.js

const express = require("express");
const router = express.Router();
const multer = require("multer");
const { upload: fileUpload } = require("../middleware/upload.middleware");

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
  deleteClass,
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
  getFees,
  getAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  getNotices,
  createNotice,
  updateNotice,
  deleteNotice,
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  uploadEventImage,
  createBranch,
  getBranches,
  inviteBranchUser,
  inviteBranchUsersBulk,
} = require("../controllers/admin.controller");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const requireSuperadmin = (req, res, next) => {
  if (req.user.role !== "superadmin") {
    return res.status(403).json({ success: false, message: "Only superadmin can perform this action" });
  }
  next();
};

// 🔐 Apply authentication ONCE for all routes
router.use(protect, authorize("admin", "superadmin"));
router.use(authorizeCollege);

// ================= ADMIN MANAGEMENT =================
router.route("/admins").get(getAdmins).post(requireSuperadmin, createAdmin);

router.route("/admins/:id").put(requireSuperadmin, updateAdmin).delete(requireSuperadmin, deleteAdmin);

// ================= DASHBOARD =================
router.get("/dashboard", getDashboardStats);

// ================= BRANCHES + INVITES =================
router.route("/branches").get(getBranches).post(createBranch);
router.post("/invite-user", inviteBranchUser);
router.post("/invite-users-bulk", upload.single("file"), inviteBranchUsersBulk);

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
router.route("/classes/:id").delete(deleteClass);

router.post("/assign-teacher", assignTeacherToClass);

// ================= NOTICES =================
router.route("/notices").get(getNotices).post(createNotice);
router.route("/notices/:id").put(updateNotice).delete(deleteNotice);

// ================= EVENTS =================
router.route("/events").get(getEvents).post(createEvent);
router.route("/events/:id").put(updateEvent).delete(deleteEvent);
router.post("/events/upload-image", fileUpload.single("image"), uploadEventImage);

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

// ================= FEES =================
router.get("/fees", getFees);

module.exports = router;
