const mongoose = require("mongoose");

const feeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    type: {
      type: String,
      default: "other",
      enum: ["exam", "tuition", "library", "lab", "sports", "transport", "other", "development"],
    },
    description: { type: String, trim: true },
    applicableTo: {
      type: String,
      enum: ["student", "teacher", "parent", "all"],
      default: "student",
      index: true,
    },
    dueDate: { type: Date },
    status: { type: String, enum: ["pending", "paid"], default: "pending" },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: "College", index: true },
    college: { type: String, trim: true },
    branchId: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", index: true },
    branch: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

feeSchema.index({ branchId: 1, applicableTo: 1, createdAt: -1 });

module.exports = mongoose.model("Fee", feeSchema);
