// backend/src/routes/common.routes.js
const express = require('express');
const router = express.Router();
const {
  getNotices,
  getEventsPreview,
  getCampusHighlights,
  getActivePolls,
  submitPollVote,
  submitDemoRequest,
  sendTestEmail,
  triggerSOS,
  chatbotQuery
} = require('../controllers/common.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// Public routes
router.get('/notices', getNotices);
router.get('/events/preview', getEventsPreview);
router.get('/highlights', getCampusHighlights);
router.post('/public/demo-request', submitDemoRequest);
router.get('/test-email', sendTestEmail);

// Protected routes
router.get('/polls', protect, getActivePolls);
router.post('/polls/:id/vote', protect, submitPollVote);
router.post('/sos', protect, authorize('teacher', 'student', 'parent', 'branchAdmin'), triggerSOS);
router.post('/chatbot', protect, authorize('teacher', 'student', 'parent', 'branchAdmin'), chatbotQuery);

module.exports = router;
