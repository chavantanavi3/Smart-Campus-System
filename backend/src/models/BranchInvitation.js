const mongoose = require('mongoose');

const invitationSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['teacher', 'student', 'parent'],
    required: true
  },
  branchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    required: true
  },
  collegeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'College',
    required: true
  },
  // Role-specific data
  teacherData: {
    employeeId: String,
    subjects: [String]
  },
  studentData: {
    enrollmentNumber: String,
    semester: Number,
    classId: mongoose.Schema.Types.ObjectId
  },
  parentData: {
    studentEnrollmentNumber: String,
    relationship: String
  },
  // Invitation status
  token: {
    type: String,
    required: true,
    unique: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'expired', 'cancelled'],
    default: 'pending'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  acceptedAt: Date
}, {
  timestamps: true
});

// Indexes
invitationSchema.index({ email: 1, branchId: 1 });
invitationSchema.index({ token: 1 });
invitationSchema.index({ status: 1, expiresAt: 1 });

module.exports = mongoose.model('Invitation', invitationSchema);