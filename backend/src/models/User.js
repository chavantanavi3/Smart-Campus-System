const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId && !this.githubId;
      },
    },
    role: {
      type: String,
      enum: ["super_admin", "admin", "teacher", "student", "parent"],
      default: "student",
    },
    college: {
      type: String,
      required: true,
      enum: [
        "COEP",
        "PICT",
        "VIT Pune",
        "VIIT Pune",
        "MIT WPU",
        "PCCOE",
        "DYPCOE",
        "Sinhgad",
        "Cummins",
        "AISSMS",
        "PVG",
        "MMCOE",
        "JSPM",
        "SIT Pune",
        "IIIT Pune",
        "NIT Pune",
        "BVP Pune",
        "Modern College",
        "GHRCEM",
        "Zeal College",
      ],
    },
    branch: {
      type: String,
      enum: [
        "Computer Science",
        "Information Technology",
        "Electronics",
        "Electrical",
        "Mechanical",
        "Civil",
        "AIML",
        "Data Science",
      ],
      required: function () {
        return this.role === "student";
      },
    },
    semester: {
      type: Number,
      min: 1,
      max: 8,
      required: function () {
        return this.role === "student";
      },
    },
    rollNumber: {
      type: String,
      sparse: true,
    },
    employeeId: {
      type: String,
      sparse: true,
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    profilePhoto: {
      type: String,
      default:
        "https://res.cloudinary.com/smartcampus/image/upload/v1/default-avatar",
    },
    googleId: String,
    githubId: String,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    isActive: {
      type: Boolean,
      default: true,
    },
    mood: {
      type: String,
      enum: ["happy", "neutral", "serious", "calm"],
      default: "neutral",
    },
    points: {
      type: Number,
      default: 0,
    },
    lastLogin: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Teacher-specific fields
    qualification: { type: String, trim: true },
    experience: { type: Number },
    specialization: { type: String, trim: true },
    // Shared contact fields
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
  },
  {
    timestamps: true,
  },
);

// Encrypt password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
