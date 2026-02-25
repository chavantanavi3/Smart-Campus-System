// backend/src/models/Feedback.js
const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['general', 'academic', 'faculty', 'facility', 'mess', 'library', 'transport', 'other'],
    required: true
  },
  category: {
    type: String,
    enum: ['suggestion', 'complaint', 'appreciation', 'query', 'issue'],
    default: 'suggestion'
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  attachments: [{
    url: String,
    filename: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['pending', 'acknowledged', 'in-progress', 'resolved', 'rejected', 'closed'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  department: {
    type: String,
    enum: ['academic', 'administration', 'hostel', 'mess', 'library', 'sports', 'cultural', 'technical', 'other'],
    default: 'other'
  },
  
  // Response/Resolution
  responses: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    isOfficial: {
      type: Boolean,
      default: false
    }
  }],
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedAt: Date,
  resolution: String,
  
  // Metadata
  ipAddress: String,
  userAgent: String,
  tags: [String],
  
  // Satisfaction survey
  satisfactionRating: {
    type: Number,
    min: 1,
    max: 5
  },
  satisfactionFeedback: String
}, {
  timestamps: true
});

// Indexes for efficient querying
feedbackSchema.index({ user: 1, createdAt: -1 });
feedbackSchema.index({ status: 1, priority: 1 });
feedbackSchema.index({ type: 1, category: 1 });
feedbackSchema.index({ createdAt: -1 });

// Virtual for response time
feedbackSchema.virtual('responseTime').get(function() {
  if (this.responses && this.responses.length > 0) {
    const firstResponse = this.responses[0];
    return firstResponse.createdAt - this.createdAt;
  }
  return null;
});

// Virtual for resolution time
feedbackSchema.virtual('resolutionTime').get(function() {
  if (this.resolvedAt) {
    return this.resolvedAt - this.createdAt;
  }
  return null;
});

// Method to add response
feedbackSchema.methods.addResponse = function(userId, message, isOfficial = false) {
  this.responses.push({
    user: userId,
    message,
    isOfficial
  });

  if (this.status === 'pending') {
    this.status = 'acknowledged';
  }

  return this.save();
};

// Method to resolve feedback
feedbackSchema.methods.resolve = function(userId, resolution, satisfactionRating = null) {
  this.status = 'resolved';
  this.resolvedBy = userId;
  this.resolvedAt = new Date();
  this.resolution = resolution;
  
  if (satisfactionRating) {
    this.satisfactionRating = satisfactionRating;
  }

  return this.save();
};

// Method to check if user can view this feedback
feedbackSchema.methods.canView = function(userId, userRole) {
  if (this.isPublic) return true;
  if (this.user.toString() === userId.toString()) return true;
  if (userRole === 'admin') return true;
  if (userRole === 'teacher' && this.department === 'academic') return true;
  return false;
};

// Static method to get feedback statistics
feedbackSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
        urgent: { $sum: { $cond: [{ $eq: ['$priority', 'urgent'] }, 1, 0] } },
        averageRating: { $avg: '$rating' },
        averageSatisfaction: { $avg: '$satisfactionRating' }
      }
    }
  ]);

  return stats[0] || {
    total: 0,
    pending: 0,
    resolved: 0,
    urgent: 0,
    averageRating: 0,
    averageSatisfaction: 0
  };
};

module.exports = mongoose.model('Feedback', feedbackSchema);
