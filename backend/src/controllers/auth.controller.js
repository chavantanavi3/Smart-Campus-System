// backend/src/controllers/auth.controller.js
const User = require("../models/User");
const { generateToken } = require("../utils/jwt.utils");
const sendEmail = require("../utils/email.utils");
const { hashToken } = require("../utils/token");
const { clearLoginRateLimit } = require("../middleware/rateLimit.middleware");
const crypto = require("crypto");
const { validationResult } = require("express-validator");

// =====================
// Register user
// =====================
exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      name,
      email,
      password,
      role,
      college,
      branch,
      semester,
      rollNumber,
      employeeId,
      parentId,
    } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      college: college || "COEP",
      branch: role === "student" ? branch : undefined,
      semester: role === "student" ? semester : undefined,
      rollNumber: role === "student" ? rollNumber : undefined,
      employeeId: role === "teacher" ? employeeId : undefined,
      parentId: role === "parent" ? parentId : undefined,
    });

    const token = generateToken({
      id: user._id,
      userId: user._id,
      role: user.role,
      collegeId: user.collegeId || null,
      branchId: user.branchId || null,
    });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        college: user.college,
        branch: user.branch,
        semester: user.semester,
        profilePhoto: user.profilePhoto,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Login user
// =====================
exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    // always query with a lower‑cased email; the schema also lowercases on save
    let { email, password } = req.body;
    email = (email || "").toLowerCase().trim();

    // helpful debug log when working through login problems
    console.log(`login attempt for ${email}`);

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    if (!user.isActive || user.status === "pendingActivation") {
      return res.status(403).json({
        success: false,
        message: "Account is not active. Complete onboarding or contact administrator.",
      });
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    // Update last login
    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });

    const token = generateToken({
      id: user._id,
      userId: user._id,
      role: user.role,
      collegeId: user.collegeId || null,
      branchId: user.branchId || null,
    });
    clearLoginRateLimit(req);

    // Set cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        collegeId: user.collegeId,
        branchId: user.branchId,
        college: user.college,
        branch: user.branch,
        semester: user.semester,
        profilePhoto: user.profilePhoto,
        points: user.points,
        mood: user.mood,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Verify onboarding token
// =====================
exports.verifyToken = async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) {
      return res.status(400).json({ success: false, message: "Token is required" });
    }

    const hashedToken = hashToken(token);
    const user = await User.findOne({
      activationToken: hashedToken,
      activationExpires: { $gt: new Date() },
      status: "pendingActivation",
    })
      .select("email role collegeId branchId college branch")
      .populate("branchId", "name");

    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired token" });
    }

    return res.json({
      success: true,
      data: {
        email: user.email,
        role: user.role,
        isRolePredefined: true,
        collegeId: user.collegeId,
        branchId: user.branchId?._id || user.branchId,
        collegeName: user.college,
        branchName: user.branchId?.name || user.branch,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

const getRoleRequiredFields = (role) => {
  switch (role) {
    case "branchAdmin":
      return ["name", "phone"];
    case "teacher":
      return ["name", "phone", "employeeId"];
    case "student":
      return ["name", "phone", "enrollmentNumber", "semester"];
    case "parent":
      return ["name", "phone", "enrollmentNumber", "relationship"];
    default:
      return ["name"];
  }
};

// =====================
// Activate invited account
// =====================
exports.activateAccount = async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;

    if (!token || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "token, password and confirmPassword are required",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: "Passwords do not match" });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const hashedToken = hashToken(token);
    const user = await User.findOne({
      activationToken: hashedToken,
      activationExpires: { $gt: new Date() },
      status: "pendingActivation",
    }).select("+activationToken +password");

    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired token" });
    }

    const requiredFields = getRoleRequiredFields(user.role);
    for (const field of requiredFields) {
      if (!req.body[field]) {
        return res.status(400).json({
          success: false,
          message: `${field} is required for ${user.role}`,
        });
      }
    }

    user.name = req.body.name;
    user.phone = req.body.phone;
    user.password = password;
    user.status = "active";
    user.isActive = true;
    user.activationToken = undefined;
    user.activationExpires = undefined;

    if (user.role === "teacher") {
      user.employeeId = req.body.employeeId;
      user.qualification = req.body.qualification || user.qualification;
      user.experience = req.body.experience !== undefined && req.body.experience !== ""
        ? Number(req.body.experience)
        : user.experience;
      user.specialization = req.body.specialization || user.specialization;
    }

    if (user.role === "student") {
      user.enrollmentNumber = req.body.enrollmentNumber;
      user.rollNumber = req.body.enrollmentNumber;
      user.semester = Number(req.body.semester);
    }

    if (user.role === "parent") {
      user.enrollmentNumber = req.body.enrollmentNumber;
      user.relationship = req.body.relationship;

      const linkedStudent = await User.findOne({
        role: "student",
        $or: [{ enrollmentNumber: req.body.enrollmentNumber }, { rollNumber: req.body.enrollmentNumber }],
        collegeId: user.collegeId || undefined,
        branchId: user.branchId || undefined,
      }).select("_id");
      if (linkedStudent) {
        user.parentId = linkedStudent._id;
      }
    }

    await user.save();

    return res.json({
      success: true,
      message: "Account activated successfully",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Get profile
// =====================
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json({ success: true, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Update profile
// =====================
exports.updateProfile = async (req, res) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      mood: req.body.mood,
      branch: req.body.branch,
      semester: req.body.semester,
    };

    Object.keys(fieldsToUpdate).forEach(
      (key) => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.json({ success: true, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Upload profile photo
// =====================
exports.uploadPhoto = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Please upload a file" });

    const photoUrl = `/uploads/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { profilePhoto: photoUrl },
      { new: true }
    ).select("-password");

    res.json({ success: true, photoUrl: user.profilePhoto });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Forgot password
// =====================
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (user.role === "superadmin") {
      return res.status(403).json({ success: false, message: "Password reset not available for this account" });
    }

    const resetToken = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const message = `
      <h1>Password Reset Request</h1>
      <p>Click the link below to reset your password (valid for 10 minutes):</p>
      <a href="${resetUrl}" target="_blank">Reset Password</a>
    `;

    try {
      await sendEmail({ email: user.email, subject: "Password Reset - Smart Campus", message });
      res.json({ success: true, message: "Email sent" });
    } catch (err) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      res.status(500).json({ success: false, message: "Email could not be sent" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Reset password
// =====================
exports.resetPassword = async (req, res) => {
  try {
    const resetPasswordToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ success: false, message: "Invalid or expired token" });

    if (user.role === "superadmin") {
      return res.status(403).json({ success: false, message: "Password reset not available for this account" });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.json({ success: true, message: "Password reset successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Google login
// =====================
exports.googleLogin = async (req, res) => {
  try {
    const { email, name, googleId } = req.body;

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name, email, googleId, role: "student", college: "COEP" });
    } else if (!user.googleId) {
      user.googleId = googleId;
      await user.save({ validateBeforeSave: false });
    }

    const token = generateToken({
      id: user._id,
      userId: user._id,
      role: user.role,
      collegeId: user.collegeId || null,
      branchId: user.branchId || null,
    });
    res.json({ success: true, token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// GitHub login
// =====================
exports.githubLogin = async (req, res) => {
  try {
    const { email, name, githubId } = req.body;

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name, email, githubId, role: "student", college: "COEP" });
    } else if (!user.githubId) {
      user.githubId = githubId;
      await user.save({ validateBeforeSave: false });
    }

    const token = generateToken({
      id: user._id,
      userId: user._id,
      role: user.role,
      collegeId: user.collegeId || null,
      branchId: user.branchId || null,
    });
    res.json({ success: true, token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Get current user (me)
// =====================
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Logout
// =====================
exports.logout = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: "Logged out successfully"
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// =====================
// Change password
// =====================
exports.changePassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Check current password
    const isPasswordMatch = await user.comparePassword(currentPassword);
    if (!isPasswordMatch) {
      return res.status(400).json({ success: false, message: "Current password is incorrect" });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};
