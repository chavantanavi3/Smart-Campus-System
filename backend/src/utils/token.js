const crypto = require("crypto");

const generateActivationToken = (expiresInMs = 24 * 60 * 60 * 1000) => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

  return {
    rawToken,
    hashedToken,
    expiresAt: new Date(Date.now() + expiresInMs),
  };
};

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

module.exports = {
  generateActivationToken,
  hashToken,
};
