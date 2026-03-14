// src/monitoring/metricsRoute.js
// Exposes a /api/metrics endpoint for health dashboards.
// Protected by a secret token in production.

const { getMetricsSummary } = require('./metrics');

module.exports = function metricsRoute(req, res) {
  // In production, require a metrics token to prevent public exposure
  if (process.env.NODE_ENV === 'production') {
    const token = req.headers['x-metrics-token'];
    if (!token || token !== process.env.METRICS_TOKEN) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  }

  res.json({
    service:   'tradecro-api',
    timestamp: new Date().toISOString(),
    ...getMetricsSummary(),
  });
};
