// src/middleware/rateLimiter.js
// ------------------------------
// Two separate limiters:
//   globalLimiter → applied to all routes (100 req / 15 min)
//   authLimiter   → stricter, applied only to /auth/login & /auth/register
//                   (10 attempts / 15 min) to block brute-force attacks

const rateLimit = require('express-rate-limit');

// ── Global limiter ────────────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,
  standardHeaders: true,      // sends RateLimit-* headers in the response
  legacyHeaders:  false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.'
  }
});

// ── Auth limiter ──────────────────────────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,                    // only 10 login attempts per 15 min per IP
  standardHeaders: true,
  legacyHeaders:  false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.'
  },
  skipSuccessfulRequests: true  // successful logins don't count against the limit
});

module.exports = { globalLimiter, authLimiter };
