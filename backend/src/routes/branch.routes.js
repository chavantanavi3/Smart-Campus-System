const express = require("express");
const router = express.Router();
const multer = require("multer");
const { protect, authorize, authorizeCollege, authorizeBranch } = require("../middleware/auth.middleware");
const {
  getDashboardStats,
  getUsers,
  getClasses,
  inviteUser,
  inviteBulkUsers,
  getInvitations,
  createClass,
  updateClass,
  deleteClass,
  addStudentsToClass,
  removeStudentFromClass,
  assignTeacherToClassOrSubject,
  assignStudentToClass,
  getAttendanceRecords,
  getAttendanceReport,
  editAttendanceRecord,
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  linkSubjectToClassAndTeacher,
  getFees,
  createFee,
  deleteFee,
} = require("../controllers/branch.controller");
const { getBranchComplaints, updateComplaintStatus } = require("../controllers/complaint.controller");
const { getMessMenu, updateMessMenu } = require("../controllers/admin.controller");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.use(protect, authorize("branchAdmin"), authorizeCollege, authorizeBranch);

router.get("/dashboard", getDashboardStats);
router.get("/users", getUsers);
router.get("/invitations", getInvitations);
router.get("/classes", getClasses);
router.post("/classes", createClass);
router.put("/classes/:id", updateClass);
router.delete("/classes/:id", deleteClass);
router.post("/classes/:id/students", addStudentsToClass);
router.delete("/classes/:id/students/:studentId", removeStudentFromClass);
router.put("/teachers/:teacherId/assignment", assignTeacherToClassOrSubject);
router.put("/students/:studentId/class", assignStudentToClass);
router.get("/attendance", getAttendanceRecords);
router.get("/attendance/report", getAttendanceReport);
router.put("/attendance/:id", editAttendanceRecord);
router.get("/subjects", getSubjects);
router.post("/subjects", createSubject);
router.put("/subjects/:subjectId", updateSubject);
router.delete("/subjects/:subjectId", deleteSubject);
router.post("/subjects/:subjectId/link", linkSubjectToClassAndTeacher);
router.get("/fees", getFees);
router.post("/fees", createFee);
router.delete("/fees/:id", deleteFee);
router.get("/mess-menu/:day", getMessMenu);
router.put("/mess-menu/:day", updateMessMenu);
router.post("/invite-user", inviteUser);
router.post("/invite-bulk", upload.single("file"), inviteBulkUsers);
router.get("/complaints", getBranchComplaints);
router.put("/complaints/:id/status", updateComplaintStatus);

module.exports = router;
