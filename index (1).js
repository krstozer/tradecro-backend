// src/middleware/security/rateLimiter.js
// Two-tier rate limiting:
//   1. apiLimiter    — general limit on all routes (prevents abuse)
//   2. authLimiter   — stricter limit on /auth/login (brute force protection)
//   3. uploadLimiter — loose limit on file uploads (prevent storage abuse)

const rateLimit = require('express-rate-limit');
const logger    = require('../../utils/logger');

// ── Shared response when limit is hit ────────────────────────────────────────
const rateLimitHandler = (req, res) => {
  logger.warn(`Rate limit exceeded: ${req.ip} → ${req.path}`);
  res.status(429).json({
    error:   'Too many requests',
    message: 'You have exceeded the request limit. Please try again later.',
    retryAfter: Math.ceil(res.getHeader('Retry-After') || 60),
  });
};

// ── 1. General API limiter ────────────────────────────────────────────────────
// 200 requests per 15 minutes per IP — enough for normal usage,
// blocks bots and scrapers.
const apiLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,  // 15 minutes
  max:              200,
  standardHeaders:  true,   // Return RateLimit-* headers
  legacyHeaders:    false,
  handler:          rateLimitHandler,
  skip: (req) => req.path === '/health', // don't limit health checks
});

// ── 2. Auth / login brute force limiter ──────────────────────────────────────
// 10 failed attempts per 15 minutes per IP.
// After 10 attempts, the IP is blocked for the window.
// This makes automated password guessing impractical.
const authLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,  // 15 minutes
  max:              10,
  standardHeaders:  true,
  legacyHeaders:    false,
  handler:          rateLimitHandler,
  // Only count failed responses (status >= 400) towards the limit
  skipSuccessfulRequests: true,
  keyGenerator: (req) => {
    // Key by IP + email combo to prevent targeting specific accounts
    const email = req.body?.email?.toLowerCase() || '';
    return `${req.ip}:${email}`;
  },
});

// ── 3. Upload limiter ─────────────────────────────────────────────────────────
// 20 uploads per hour per IP — prevents storage abuse
const uploadLimiter = rateLimit({
  windowMs:        60 * 60 * 1000,  // 1 hour
  max:             20,
  standardHeaders: true,
  legacyHeaders:   false,
  handler:         rateLimitHandler,
});

module.exports = { apiLimiter, authLimiter, uploadLimiter };
