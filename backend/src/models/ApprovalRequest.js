// backend/src/models/ApprovalRequest.js
const mongoose = require('mongoose');

const approvalRequestSchema = new mongoose.Schema({
  collegeName: {
    type: String,
    required: [true, 'College name is required']
  },
  collegeCode: String,
  adminName: {
    type: String,
    required: [true, 'Admin name is required']
  },
  adminEmail: {
    type: String,
    required: [true, 'Admin email is required'],
    lowercase: true
  },
  adminPhone: String,
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  documents: [{
    name: String,
    url: String,
    type: String
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  notes: String,
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ApprovalRequest', approvalRequestSchema);