// backend/src/routes/auth.routes.js
const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const {
  register,
  login,
  googleLogin,
  githubLogin,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  uploadPhoto,
  getMe,
  logout,
  changePassword,
  verifyToken,
  activateAccount,
} = require("../controllers/auth.controller");
const { protect, authorize } = require("../middleware/auth.middleware");
const { upload } = require("../middleware/upload.middleware");
const { loginRateLimiter } = require("../middleware/rateLimit.middleware");

// =====================
// Validation rules
// =====================
const registerValidation = [
  body("name").notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("role")
    .isIn(["branchAdmin", "student", "teacher", "parent"])
    .withMessage("Invalid role"),
  body("branch")
    .if(body("role").equals("student"))
    .notEmpty()
    .withMessage("Branch is required for students"),
  body("semester")
    .if(body("role").equals("student"))
    .isInt({ min: 1, max: 8 })
    .withMessage("Valid semester is required"),
  body("college")
    .isIn([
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
    ])
    .withMessage("Invalid college selection"),
];

const loginValidation = [
  // normalizeEmail lowercases and trims the address so the lookup matches
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

const forgotPasswordValidation = [
  body("email").isEmail().withMessage("Please provide a valid email"),
];

const resetPasswordValidation = [
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

const changePasswordValidation = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters"),
];

// =====================
// Routes
// =====================

// Registration - only admin/superadmin can register new users
router.post(
  "/register",
  protect,
  authorize("admin", "superadmin"),
  registerValidation,
  register
);

// Login
router.post("/login", loginRateLimiter, loginValidation, login);
router.get("/verify-token", verifyToken);
router.post("/activate-account", activateAccount);

// Google login
router.post("/google", googleLogin);

// GitHub login
router.post("/github", githubLogin);

// Forgot password
router.post("/forgot-password", forgotPasswordValidation, forgotPassword);

// Reset password
router.put("/reset-password/:token", resetPasswordValidation, resetPassword);

// Get current user profile (protected)
router.get("/profile", protect, getProfile);

// Update profile
router.put("/profile", protect, updateProfile);

// Upload profile photo
router.post("/upload-photo", protect, upload.single("photo"), uploadPhoto);

// DeepSeek additions
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);
router.put("/change-password", protect, changePasswordValidation, changePassword);

module.exports = router;
