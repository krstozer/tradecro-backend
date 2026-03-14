const logger = require('../utils/logger');

function errorHandler(err, req, res, next) {
  const requestId = req.requestId || 'unknown';
  const status    = err.status || err.statusCode || 500;

  // Log full error internally
  logger.error(err.message, {
    requestId,
    status,
    path:   req.path,
    method: req.method,
    stack:  process.env.NODE_ENV !== 'production' ? err.stack : undefined,
  });

  // CORS errors get a specific message
  if (err.message?.includes('not allowed by CORS')) {
    return res.status(403).json({ error: 'Forbidden', requestId });
  }

  // Sequelize validation errors — surface field-level messages
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      error:    'Validation error',
      details:  err.errors?.map(e => e.message),
      requestId,
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Invalid or expired token', requestId });
  }

  // Generic — mask internals in production
  res.status(status).json({
    error:     process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    requestId,
  });
}

module.exports = { errorHandler };
