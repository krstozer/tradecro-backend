// src/middleware/security/requestId.js
// Attaches a unique ID to every request for tracing.
// Returned in the X-Request-Id response header.

const { randomUUID } = require('crypto');

module.exports = function requestId(req, res, next) {
  const id = randomUUID();
  req.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
};
