// backend/src/routes/parent.routes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getDashboard,
  getChildAttendance,
  getChildMarks,
  getChildAssignments,
  getChildFees,
  submitFeedback,
  getNotifications
} = require('../controllers/parent.controller');

// All routes require parent authentication
router.use(protect, authorize('parent'));

// Dashboard
router.get('/dashboard', getDashboard);

// Notifications
router.get('/notifications', getNotifications);

// Child specific routes
router.get('/attendance/:childId', getChildAttendance);
router.get('/marks/:childId', getChildMarks);
router.get('/assignments/:childId', getChildAssignments);
router.get('/fees/:childId', getChildFees);

// Feedback
router.post('/feedback', submitFeedback);

module.exports = router;