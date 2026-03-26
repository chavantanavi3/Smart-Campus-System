const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email",
      ],
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId && !this.githubId && this.status !== "pendingActivation";
      },
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // never return password by default
    },
    role: {
      type: String,
      enum: ["superadmin", "admin", "branchAdmin", "teacher", "student", "parent"],
      default: "student",
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      index: true,
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      index: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      index: true,
    },
    college: {
      type: String,
      required: true,
      trim: true,
    },
    branch: {
      type: String,
      trim: true,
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
    rollNumber: { type: String, sparse: true },
    employeeId: { type: String, sparse: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    profilePhoto: {
      type: String,
      default:
        "https://res.cloudinary.com/smartcampus/image/upload/v1/default-avatar",
    },
    googleId: String,
    githubId: String,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    activationToken: {
      type: String,
      select: false,
    },
    activationExpires: Date,
    status: {
      type: String,
      enum: ["pendingActivation", "active"],
      default: "active",
      index: true,
    },
    isActive: { type: Boolean, default: true },
    mood: {
      type: String,
      enum: ["happy", "neutral", "serious", "calm"],
      default: "neutral",
    },
    points: { type: Number, default: 0 },
    lastLogin: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    // Teacher-specific fields
    qualification: { type: String, trim: true },
    experience: { type: Number },
    specialization: { type: String, trim: true },
    // Student/Parent onboarding fields
    enrollmentNumber: { type: String, sparse: true, trim: true },
    relationship: { type: String, trim: true },
    // Shared contact fields
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    passwordChangedAt: Date,
  },
  { timestamps: true }
);

// Encrypt password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    this.passwordChangedAt = Date.now();
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Check if password was changed after JWT issued
userSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10
    );
    return JWTTimestamp < changedTimestamp;
  }
  return false;
};

module.exports = mongoose.model("User", userSchema);
