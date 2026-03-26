const mongoose = require("mongoose");

const branchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Branch name is required"],
      trim: true,
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: [true, "College ID is required"],
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    subjects: [
      {
        name: { type: String, required: true, trim: true },
        code: { type: String, required: true, trim: true, uppercase: true },
        credits: { type: Number, default: 0, min: 0 },
        isActive: { type: Boolean, default: true },
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

branchSchema.index({ collegeId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Branch", branchSchema);
