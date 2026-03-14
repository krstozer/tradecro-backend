const logger = require('../utils/logger');

function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    logger.info(`${req.method} ${req.path} ${res.statusCode} ${Date.now() - start}ms`, {
      requestId: req.requestId,
      ip:        req.ip,
    });
  });
  next();
}

module.exports = { requestLogger };
