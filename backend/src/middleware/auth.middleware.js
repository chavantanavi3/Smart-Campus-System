// backend/src/middleware/auth.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers or cookies
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token",
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId || decoded.id;

    // Get user from token
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is deactivated",
      });
    }

    // Check if password changed after token was issued
    if (user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        success: false,
        message: "Password recently changed. Please login again.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired",
      });
    }
    console.error("Token verification failed:", error);
    next(error);
  }
};

// Restrict to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`,
      });
    }
    next();
  };
};

// College-based authorization
const authorizeCollege = (req, res, next) => {
  // Superadmin can access all colleges
  if (req.user.role === "superadmin") {
    return next();
  }

  const requestedCollegeId =
    req.body.collegeId || req.query.collegeId || req.params.collegeId;
  const requestedCollege =
    req.body.college || req.query.college || req.params.college;

  if (requestedCollegeId) {
    if (!req.user.collegeId || requestedCollegeId.toString() !== req.user.collegeId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only access data from your own college",
      });
    }
  }

  if (requestedCollege && requestedCollege !== req.user.college) {
    return res.status(403).json({
      success: false,
      message: "You can only access data from your own college",
    });
  }

  next();
};

const authorizeBranch = (req, res, next) => {
  if (req.user.role === "superadmin" || req.user.role === "admin") {
    return next();
  }

  const requestedBranchId =
    req.body.branchId || req.query.branchId || req.params.branchId;

  if (requestedBranchId) {
    if (!req.user.branchId || requestedBranchId.toString() !== req.user.branchId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only access data from your own branch",
      });
    }
  }

  next();
};

module.exports = {
  protect,
  authorize,
  restrictTo: authorize,
  authorizeCollege,
  authorizeBranch,
  checkRole: authorize,
};
