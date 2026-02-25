// backend/src/routes/common.routes.js
const express = require('express');
const router = express.Router();
const {
  getNotices,
  getEventsPreview,
  getCampusHighlights,
  getActivePolls,
  submitPollVote
} = require('../controllers/common.controller');
const { protect } = require('../middleware/auth.middleware');

// Public routes
router.get('/notices', getNotices);
router.get('/events/preview', getEventsPreview);
router.get('/highlights', getCampusHighlights);

// Protected routes
router.get('/polls', protect, getActivePolls);
router.post('/polls/:id/vote', protect, submitPollVote);

module.exports = router;
