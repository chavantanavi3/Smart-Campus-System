// backend/src/routes/teacher.routes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getDashboard,
  getClasses,
  getClassDetails,
  markAttendance,
  getClassAttendance,
  createAssignment,
  getAssignments,
  getAssignmentDetails,
  gradeAssignment,
  updateAssignment,
  deleteAssignment,
  submitLeaveRequest,
  getProfile,
  updateProfile,
  getSchedule,
  getFees
} = require('../controllers/teacher.controller');
const { getTeacherComplaints, updateComplaintStatus } = require('../controllers/complaint.controller');

// All routes require teacher authentication
router.use(protect, authorize('teacher'));

// Profile
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

// Dashboard
router.get('/dashboard', getDashboard);
router.get('/fees', getFees);

// Schedule
router.get('/schedule', getSchedule);

// Classes
router.get('/classes', getClasses);
router.get('/classes/:classId', getClassDetails);

// Attendance
router.post('/attendance', markAttendance);
router.get('/attendance/:classId', getClassAttendance);

// Assignments
router.route('/assignments')
  .get(getAssignments)
  .post(createAssignment);

router.get('/assignments/:assignmentId', getAssignmentDetails);
router.put('/assignments/:assignmentId', updateAssignment);
router.delete('/assignments/:assignmentId', deleteAssignment);
router.put('/assignments/:assignmentId/grade/:submissionId', gradeAssignment);

// Leave
router.post('/leave', submitLeaveRequest);

// Complaints
router.get('/complaints', getTeacherComplaints);
router.put('/complaints/:id/status', updateComplaintStatus);

module.exports = router;
