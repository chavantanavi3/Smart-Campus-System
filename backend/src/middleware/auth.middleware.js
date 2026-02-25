const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "User not found" });
      }

      if (!req.user.isActive) {
        return res.status(403).json({ message: "Account is deactivated" });
      }

      next();
    } catch (error) {
      console.error("Token verification failed:", error);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `User role ${req.user.role} is not authorized to access this route`,
      });
    }
    next();
  };
};

// NEW: College-based authorization
const authorizeCollege = (req, res, next) => {
  // Super admin can access all colleges
  if (req.user.role === "super_admin") {
    return next();
  }

  // For college admin, teacher, student - check if they belong to the requested college
  const requestedCollege =
    req.body.college || req.query.college || req.params.college;

  if (requestedCollege && requestedCollege !== req.user.college) {
    return res.status(403).json({
      message: "You can only access data from your own college",
    });
  }

  next();
};

module.exports = { protect, authorize, authorizeCollege };
