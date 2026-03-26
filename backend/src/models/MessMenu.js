// backend/src/models/MessMenu.js
const mongoose = require('mongoose');

const mealItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0, default: 0 }
  },
  { _id: false }
);

const messMenuSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true
  },
  breakfast: [mealItemSchema],
  lunch: [mealItemSchema],
  snacks: [mealItemSchema],
  dinner: [mealItemSchema],
  specialItems: [mealItemSchema],
  cutoffTimes: {
    breakfast: { type: String, default: '08:30' },
    lunch: { type: String, default: '12:30' },
    snacks: { type: String, default: '16:30' },
    dinner: { type: String, default: '20:30' }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

const messOrderSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  mealType: {
    type: String,
    enum: ['breakfast', 'lunch', 'snacks', 'dinner', 'custom'],
    required: true
  },
  items: [{
    name: String,
    quantity: Number,
    price: Number,
    mealType: String
  }],
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'served'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  },
  paymentMethod: String,
  paymentId: String,
  transactionId: String
}, {
  timestamps: true
});

module.exports = {
  MessMenu: mongoose.model('MessMenu', messMenuSchema),
  MessOrder: mongoose.model('MessOrder', messOrderSchema)
};
