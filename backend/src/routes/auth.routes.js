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
} = require("../controllers/auth.controller");
const { protect, authorize } = require("../middleware/auth.middleware");
const { upload } = require("../middleware/upload.middleware");

// Validation rules
const registerValidation = [
  body("name").notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("role")
    .isIn(["student", "teacher", "parent"])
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
  body("email").isEmail().withMessage("Please provide a valid email"),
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

// Routes
router.post(
  "/register",
  protect,
  authorize("admin", "super_admin"),
  registerValidation,
  register,
);
router.post("/login", loginValidation, login);
router.post("/google", googleLogin);
router.post("/github", githubLogin);
router.post("/forgot-password", forgotPasswordValidation, forgotPassword);
router.put("/reset-password/:token", resetPasswordValidation, resetPassword);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.post("/upload-photo", protect, upload.single("photo"), uploadPhoto);

module.exports = router;
