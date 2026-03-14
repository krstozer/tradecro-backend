// src/monitoring/metrics.js
// Tracks request performance and flags slow operations.
// Logs structured metrics that can be ingested by any log aggregator.

const logger = require('../utils/logger');

// Thresholds (ms)
const SLOW_REQUEST_MS = parseInt(process.env.SLOW_REQUEST_MS  || '1000');
const SLOW_QUERY_MS   = parseInt(process.env.SLOW_QUERY_MS    || '500');

// ── In-memory metrics (resets on restart) ─────────────────────────────────────
// For production, consider exporting these to a time-series DB (Prometheus etc.)
const metrics = {
  requests: {
    total:    0,
    success:  0,
    errors:   0,
    byMethod: {},
    byPath:   {},
  },
  responseTimes: [],  // rolling last 1000
  slowRequests:  0,
  dbQueries: {
    total: 0,
    slow:  0,
  },
};

// ── Request performance middleware ────────────────────────────────────────────
function requestMetrics(req, res, next) {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    const status     = res.statusCode;
    const method     = req.method;
    const path       = req.route?.path || req.path;

    // Update counters
    metrics.requests.total++;
    if (status < 400) metrics.requests.success++;
    else              metrics.requests.errors++;

    metrics.requests.byMethod[method] = (metrics.requests.byMethod[method] || 0) + 1;

    // Normalize path to avoid cardinality explosion (/posts/uuid → /posts/:id)
    const normalizedPath = path.replace(
      /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, ':id'
    );
    metrics.requests.byPath[normalizedPath] = (metrics.requests.byPath[normalizedPath] || 0) + 1;

    // Rolling response time window
    metrics.responseTimes.push(durationMs);
    if (metrics.responseTimes.length > 1000) metrics.responseTimes.shift();

    // Flag slow requests
    const isSlow = durationMs > SLOW_REQUEST_MS;
    if (isSlow) {
      metrics.slowRequests++;
      logger.warn('Slow request detected', {
        method, path: normalizedPath, status,
        durationMs: Math.round(durationMs),
        requestId:  req.requestId,
        userId:     req.user?.id,
        threshold:  SLOW_REQUEST_MS,
      });
    }

    // Structured access log
    logger.info('request', {
      method,
      path:       normalizedPath,
      status,
      durationMs: Math.round(durationMs),
      requestId:  req.requestId,
      userId:     req.user?.id,
      slow:       isSlow,
    });
  });

  next();
}

// ── DB query tracking (Sequelize hooks) ──────────────────────────────────────
function attachDbMetrics(sequelize) {
  sequelize.addHook('beforeQuery', (options) => {
    options._startTime = process.hrtime.bigint();
  });

  sequelize.addHook('afterQuery', (options) => {
    if (!options._startTime) return;
    const durationMs = Number(process.hrtime.bigint() - options._startTime) / 1e6;
    metrics.dbQueries.total++;

    if (durationMs > SLOW_QUERY_MS) {
      metrics.dbQueries.slow++;
      logger.warn('Slow DB query', {
        durationMs:  Math.round(durationMs),
        sql:         options.sql?.slice(0, 200), // truncate for safety
        threshold:   SLOW_QUERY_MS,
      });
    }

    if (process.env.LOG_DB_QUERIES === 'true') {
      logger.debug('db_query', {
        durationMs: Math.round(durationMs),
        sql:        options.sql?.slice(0, 200),
      });
    }
  });
}

// ── Metrics summary helpers ───────────────────────────────────────────────────
function getMetricsSummary() {
  const times = metrics.responseTimes;
  const sorted = [...times].sort((a, b) => a - b);
  const p50 = sorted[Math.floor(sorted.length * 0.50)] || 0;
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
  const p99 = sorted[Math.floor(sorted.length * 0.99)] || 0;
  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;

  return {
    requests: {
      total:       metrics.requests.total,
      success:     metrics.requests.success,
      errors:      metrics.requests.errors,
      errorRate:   metrics.requests.total
        ? ((metrics.requests.errors / metrics.requests.total) * 100).toFixed(2) + '%'
        : '0%',
    },
    responseTimes: {
      avgMs: Math.round(avg),
      p50Ms: Math.round(p50),
      p95Ms: Math.round(p95),
      p99Ms: Math.round(p99),
    },
    slowRequests:  metrics.slowRequests,
    dbQueries:     metrics.dbQueries,
    uptime:        Math.round(process.uptime()),
    memoryMb:      Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
  };
}

// ── Periodic metrics logging (every 5 minutes) ────────────────────────────────
function startPeriodicMetrics(intervalMs = 5 * 60 * 1000) {
  if (process.env.NODE_ENV === 'test') return;
  setInterval(() => {
    logger.info('metrics_snapshot', getMetricsSummary());
  }, intervalMs);
}

module.exports = { requestMetrics, attachDbMetrics, getMetricsSummary, startPeriodicMetrics };
