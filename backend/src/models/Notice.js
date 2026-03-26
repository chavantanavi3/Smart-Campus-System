// backend/src/models/Notice.js
const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['academic', 'event', 'exam', 'holiday', 'general', 'emergency'],
    default: 'general'
  },
  targetAudience: {
    type: [String],
    enum: ['all', 'students', 'teachers', 'parents', 'admin'],
    default: ['all']
  },
  targetBranches: [String],
  targetSemesters: [Number],
  collegeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'College',
    index: true
  },
  college: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  attachments: [String],
  isImportant: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  views: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Notice', noticeSchema);
