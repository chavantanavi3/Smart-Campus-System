const crypto = require('crypto');

// Generate activation token
const generateActivationToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Hash token for storage
const hashToken = (token) => {
  return crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
};

// Generate expiry (24 hours from now)
const getTokenExpiry = () => {
  return Date.now() + 24 * 60 * 60 * 1000;
};

// Generate unique college code
const generateCollegeCode = (collegeName) => {
  const prefix = collegeName.substring(0, 3).toUpperCase();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${random}`;
};

module.exports = {
  generateActivationToken,
  hashToken,
  getTokenExpiry,
  generateCollegeCode
};