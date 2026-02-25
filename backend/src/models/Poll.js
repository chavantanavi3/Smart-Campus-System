// backend/src/models/Poll.js
const mongoose = require('mongoose');

const pollSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Poll title is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  options: [{
    text: {
      type: String,
      required: true
    },
    votes: {
      type: Number,
      default: 0
    }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetAudience: {
    type: [String],
    enum: ['all', 'students', 'teachers', 'parents', 'admin'],
    default: ['all']
  },
  targetBranches: [{
    type: String,
    enum: [
      'Computer Science', 'Information Technology', 'Electronics',
      'Electrical', 'Mechanical', 'Civil', 'AIML', 'Data Science'
    ]
  }],
  targetSemesters: [{
    type: Number,
    min: 1,
    max: 8
  }],
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isMultipleChoice: {
    type: Boolean,
    default: false
  },
  allowAnonymous: {
    type: Boolean,
    default: false
  },
  voters: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    votedAt: {
      type: Date,
      default: Date.now
    },
    selectedOptions: [Number] // Array of option indices for multiple choice
  }],
  totalVotes: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for efficient querying
pollSchema.index({ isActive: 1, startDate: 1, endDate: 1 });
pollSchema.index({ createdBy: 1 });
pollSchema.index({ 'voters.user': 1 });

// Virtual for checking if poll is expired
pollSchema.virtual('isExpired').get(function() {
  return new Date() > this.endDate;
});

// Virtual for checking if poll is active
pollSchema.virtual('isCurrentlyActive').get(function() {
  return this.isActive && new Date() >= this.startDate && new Date() <= this.endDate;
});

// Method to check if user has voted
pollSchema.methods.hasUserVoted = function(userId) {
  return this.voters.some(v => v.user.toString() === userId.toString());
};

// Method to add vote
pollSchema.methods.addVote = function(userId, selectedOptionIndices) {
  if (this.hasUserVoted(userId)) {
    throw new Error('User has already voted');
  }

  // Ensure selectedOptionIndices is an array
  const selections = Array.isArray(selectedOptionIndices) ? selectedOptionIndices : [selectedOptionIndices];

  // Validate for single choice polls
  if (!this.isMultipleChoice && selections.length > 1) {
    throw new Error('This poll only allows single choice');
  }

  // Validate option indices
  selections.forEach(index => {
    if (index < 0 || index >= this.options.length) {
      throw new Error('Invalid option index');
    }
  });

  // Add vote
  this.voters.push({
    user: userId,
    selectedOptions: selections,
    votedAt: new Date()
  });

  // Increment vote counts
  selections.forEach(index => {
    this.options[index].votes += 1;
  });

  this.totalVotes += 1;

  return this.save();
};

// Method to get poll results
pollSchema.methods.getResults = function() {
  return this.options.map(option => ({
    text: option.text,
    votes: option.votes,
    percentage: this.totalVotes > 0 
      ? Math.round((option.votes / this.totalVotes) * 100 * 10) / 10 
      : 0
  }));
};

module.exports = mongoose.model('Poll', pollSchema);