// src/middleware/security/helmet.js
// Configures HTTP security headers via helmet.
// Each directive is explicitly set for TradeCRO's needs.

const helmet = require('helmet');

module.exports = helmet({
  // Content Security Policy — restrict resource origins
  contentSecurityPolicy: {
    directives: {
      defaultSrc:     ["'self'"],
      scriptSrc:      ["'self'"],
      styleSrc:       ["'self'", "'unsafe-inline'"],  // inline styles from error pages
      imgSrc:         ["'self'", 'data:', 'https://*.amazonaws.com'],  // S3 photos
      connectSrc:     ["'self'"],
      fontSrc:        ["'self'"],
      objectSrc:      ["'none'"],
      mediaSrc:       ["'none'"],
      frameSrc:       ["'none'"],
      upgradeInsecureRequests: [],
    },
  },

  // Prevent clickjacking
  frameguard: { action: 'deny' },

  // Disable X-Powered-By header (don't leak Express)
  hidePoweredBy: true,

  // Force HTTPS for 1 year (only enable once SSL is confirmed working)
  // hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  hsts: process.env.NODE_ENV === 'production'
    ? { maxAge: 31536000, includeSubDomains: true, preload: true }
    : false,

  // Prevent MIME-type sniffing
  noSniff: true,

  // XSS filter for older browsers
  xssFilter: true,

  // Disable DNS prefetching
  dnsPrefetchControl: { allow: false },

  // Referrer policy — don't leak origin
  referrerPolicy: { policy: 'same-origin' },

  // Permissions policy — disable unused browser features
  permittedCrossDomainPolicies: { permittedPolicies: 'none' },
});
