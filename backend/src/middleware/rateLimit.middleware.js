const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attempts = new Map();

const getKey = (req) => {
  const ip = req.ip || req.connection?.remoteAddress || "unknown";
  const email = (req.body?.email || "").toLowerCase();
  return `${ip}:${email}`;
};

const loginRateLimiter = (req, res, next) => {
  const key = getKey(req);
  const now = Date.now();
  const record = attempts.get(key) || { count: 0, windowStart: now };

  if (now - record.windowStart > WINDOW_MS) {
    attempts.set(key, { count: 1, windowStart: now });
    return next();
  }

  if (record.count >= MAX_ATTEMPTS) {
    return res.status(429).json({
      success: false,
      message: "Too many login attempts. Try again in 15 minutes.",
    });
  }

  record.count += 1;
  attempts.set(key, record);
  return next();
};

const clearLoginRateLimit = (req) => {
  attempts.delete(getKey(req));
};

module.exports = {
  loginRateLimiter,
  clearLoginRateLimit,
};
