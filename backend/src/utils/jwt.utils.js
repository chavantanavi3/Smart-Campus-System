// backend/src/utils/jwt.utils.js
const jwt = require("jsonwebtoken");

const normalizePayload = (input) => {
  if (typeof input === "string") {
    return { id: input, userId: input };
  }
  return input || {};
};

const generateToken = (payloadInput) => {
  const payload = normalizePayload(payloadInput);
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

module.exports = { generateToken, verifyToken };
