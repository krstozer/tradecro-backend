// src/middleware/security/requestSize.js
// Enforces strict payload size limits to prevent:
//   - Memory exhaustion attacks (large JSON payloads)
//   - Bandwidth abuse (oversized file uploads)
//   - ReDoS via extremely long strings

const express = require('express');

// ── JSON body size limit ──────────────────────────────────────────────────────
// 100KB is generous for all API payloads — no legitimate request should exceed this
const jsonParser = express.json({ limit: '100kb' });

// ── URL-encoded body size limit ───────────────────────────────────────────────
const urlencodedParser = express.urlencoded({ extended: true, limit: '100kb' });

// ── String field length guard ─────────────────────────────────────────────────
// Prevents excessively long individual string fields
const MAX_FIELD_LENGTH = 10_000; // 10k chars per field

function enforceFieldLengths(req, res, next) {
  function checkObj(obj) {
    if (!obj || typeof obj !== 'object') return false;
    return Object.values(obj).some(val => {
      if (typeof val === 'string' && val.length > MAX_FIELD_LENGTH) return true;
      if (typeof val === 'object') return checkObj(val);
      return false;
    });
  }

  if (checkObj(req.body)) {
    return res.status(413).json({
      error: 'Payload too large',
      message: `Individual fields must not exceed ${MAX_FIELD_LENGTH} characters`,
    });
  }

  next();
}

module.exports = { jsonParser, urlencodedParser, enforceFieldLengths };
