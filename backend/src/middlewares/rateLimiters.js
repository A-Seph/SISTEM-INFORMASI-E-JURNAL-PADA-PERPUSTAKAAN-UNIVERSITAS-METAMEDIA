const { rateLimit } = require('express-rate-limit');
const appConfig = require('../config/app');

const limiterOptions = {
  windowMs: appConfig.rateLimit.windowMs,
  standardHeaders: true,
  legacyHeaders: false,
};

const apiLimiter = rateLimit({
  ...limiterOptions,
  limit: appConfig.rateLimit.max,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat lagi.',
    });
  },
});

const loginLimiter = rateLimit({
  ...limiterOptions,
  limit: appConfig.rateLimit.loginMax,
  skipSuccessfulRequests: true,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Terlalu banyak percobaan login. Silakan coba lagi nanti.',
    });
  },
});

module.exports = { apiLimiter, loginLimiter };
