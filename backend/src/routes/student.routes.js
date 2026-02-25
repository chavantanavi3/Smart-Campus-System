// backend/src/routes/student.routes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getDashboard,
  getAttendance,
  getAssignments,
  submitAssignment,
  getMarks,
  getEvents,
  registerForEvent,
  createMessOrder,
  getMessOrders,
  cancelMessOrder,
  makePayment,
  getPaymentReceipt,
  getPaymentHistory,
  triggerSOS,
  updateLocation,
  getPoints,
  chatbotQuery,
  getProfile,
  updateProfile
} = require('../controllers/student.controller');

// All routes require student authentication
router.use(protect, authorize('student'));

// Profile
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

// Dashboard
router.get('/dashboard', getDashboard);

// Attendance
router.get('/attendance', getAttendance);

// Assignments
router.get('/assignments', getAssignments);
router.post('/assignments/:id/submit', submitAssignment);

// Marks
router.get('/marks', getMarks);

// Events
router.get('/events', getEvents);
router.post('/events/:id/register', registerForEvent);

// Mess
router.post('/mess/order', createMessOrder);
router.get('/mess/orders', getMessOrders);
router.put('/mess/orders/:id/cancel', cancelMessOrder);

// Payments
router.post('/payments', makePayment);
router.get('/payments', getPaymentHistory);
router.get('/payments/:id/receipt', getPaymentReceipt);

// Safety
router.post('/sos', triggerSOS);
router.post('/location', updateLocation);

// Gamification
router.get('/points', getPoints);

// Chatbot
router.post('/chatbot', chatbotQuery);

module.exports = router;