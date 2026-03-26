// backend/src/models/SubscriptionPlan.js
const mongoose = require('mongoose');

const subscriptionPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Plan name is required'],
    enum: ['free', 'basic', 'premium', 'enterprise'],
    unique: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0
  },
  duration: {
    type: Number,
    required: [true, 'Duration in months is required'],
    min: 1,
    max: 60
  },
  features: [{
    type: String,
    required: true
  }],
  limits: {
    maxAdmins: { type: Number, default: 1 },
    maxTeachers: { type: Number, default: 10 },
    maxStudents: { type: Number, default: 100 },
    maxBranches: { type: Number, default: 1 }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  description: String
}, {
  timestamps: true
});

module.exports = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);