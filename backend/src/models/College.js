// backend/src/models/College.js
const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'College name is required'],
    unique: true,
    trim: true
  },
  code: {
    type: String,
    required: [true, 'College code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    country: { type: String, default: 'India' }
  },
  contact: {
    email: String,
    phone: String,
    website: String
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'premium', 'enterprise'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended', 'expired'],
      default: 'active'
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: Date,
    features: [String]
  },
  settings: {
    maxAdmins: { type: Number, default: 5 },
    maxTeachers: { type: Number, default: 50 },
    maxStudents: { type: Number, default: 1000 },
    allowParentAccess: { type: Boolean, default: true }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Generate college code before saving
collegeSchema.pre('save', async function(next) {
  if (!this.code) {
    const name = this.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    const random = Math.floor(1000 + Math.random() * 9000);
    this.code = `${name.substring(0, 4)}${random}`;
  }
  next();
});

module.exports = mongoose.model('College', collegeSchema);