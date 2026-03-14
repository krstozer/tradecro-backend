// src/middleware/security/cors.js
// Strict CORS configuration.
// Only allows requests from known TradeCRO web origins.
// Mobile apps communicate directly with the API (no CORS needed for native).

const cors = require('cors');
const logger = require('../../utils/logger');

// Allowed origins — extend as needed
const ALLOWED_ORIGINS = [
  // Production web app
  process.env.WEB_ORIGIN_PROD,
  // Staging web app
  process.env.WEB_ORIGIN_STAGING,
  // Local development
  'http://localhost:5173',
  'http://localhost:3000',
].filter(Boolean); // remove undefined env vars

module.exports = cors({
  origin(origin, callback) {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);

    if (ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }

    logger.warn(`CORS blocked request from origin: ${origin}`);
    callback(new Error(`Origin ${origin} not allowed by CORS policy`));
  },

  methods:     ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-Request-Id'],
  credentials: true,
  maxAge:      86400, // cache preflight for 24h
});
