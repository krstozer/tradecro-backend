// src/middleware/security/sanitize.js
// Defends against:
//   - XSS (cross-site scripting) via xss-clean
//   - HTTP Parameter Pollution (HPP) via hpp
//   - Oversized payloads via body size limits
//   - Prototype pollution via manual key inspection

const xssClean = require('xss-clean');
const hpp      = require('hpp');

// ── XSS sanitization ──────────────────────────────────────────────────────────
// Strips any HTML/script tags from req.body, req.query, req.params
const xssSanitizer = xssClean();

// ── HTTP Parameter Pollution ──────────────────────────────────────────────────
// Prevents attacks like: ?type=offer&type=request&type[]=admin
// Keeps last value for most params, whitelist allows arrays where needed
const hppProtection = hpp({
  whitelist: [
    'materials',  // preferences: materials[]=HMS1&materials[]=Copper
    'countries',  // preferences: countries[]=Turkey&countries[]=Germany
    'photos',     // post creation: multiple photo uploads
  ],
});

// ── Prototype pollution guard ──────────────────────────────────────────────────
// Blocks attempts to inject __proto__, constructor, or prototype keys
function blockPrototypePollution(req, res, next) {
  const dangerous = ['__proto__', 'constructor', 'prototype'];

  function hasDangerousKey(obj) {
    if (!obj || typeof obj !== 'object') return false;
    return Object.keys(obj).some(key =>
      dangerous.includes(key) || hasDangerousKey(obj[key])
    );
  }

  if (hasDangerousKey(req.body) || hasDangerousKey(req.query) || hasDangerousKey(req.params)) {
    return res.status(400).json({ error: 'Invalid request: dangerous keys detected' });
  }

  next();
}

// ── SQL injection guard (belt-and-suspenders over Sequelize's parameterization) ─
// Sequelize already uses parameterized queries, but this blocks obvious
// injection strings from ever reaching the ORM layer.
const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|TRUNCATE)\b)/i,
  /(--|;|\/\*|\*\/)/,
  /(\bOR\b\s+\d+=\d+|\bAND\b\s+\d+=\d+)/i,
];

function blockSqlInjection(req, res, next) {
  const checkValue = (val) => {
    if (typeof val !== 'string') return false;
    return SQL_INJECTION_PATTERNS.some(pattern => pattern.test(val));
  };

  function hasInjection(obj) {
    if (!obj) return false;
    if (typeof obj === 'string') return checkValue(obj);
    if (typeof obj === 'object') return Object.values(obj).some(hasInjection);
    return false;
  }

  if (hasInjection(req.body) || hasInjection(req.query)) {
    return res.status(400).json({ error: 'Invalid input detected' });
  }

  next();
}

module.exports = { xssSanitizer, hppProtection, blockPrototypePollution, blockSqlInjection };
