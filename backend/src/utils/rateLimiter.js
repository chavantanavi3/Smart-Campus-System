const rateLimit = require('express-rate-limit');
const MongoStore = require('rate-limit-mongo');

const loginLimiter = rateLimit({
  store: new MongoStore({
    uri: process.env.MONGODB_URI,
    expireTimeMs: 15 * 60 * 1000 // 15 minutes
  }),
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 attempts per window
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.'
  }
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.'
  }
});

module.exports = { loginLimiter, apiLimiter };