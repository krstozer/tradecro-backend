const express = require('express');
const routes  = require('./routes');
const { errorHandler } = require('./middleware/errorHandler');

// Security middleware
const helmetConfig   = require('./middleware/security/helmet');
const corsConfig     = require('./middleware/security/cors');
const { apiLimiter } = require('./middleware/security/rateLimiter');
const { xssSanitizer, hppProtection, blockPrototypePollution, blockSqlInjection } = require('./middleware/security/sanitize');
const { jsonParser, urlencodedParser, enforceFieldLengths } = require('./middleware/security/requestSize');
const requestId      = require('./middleware/security/requestId');

// Monitoring
const { requestMetrics } = require('./monitoring/metrics');
const metricsRoute       = require('./monitoring/metricsRoute');

const app = express();

// 1. Request ID
app.use(requestId);
// 2. Security headers
app.use(helmetConfig);
// 3. CORS
app.use(corsConfig);
// 4. Body parsing with size limits
app.use(jsonParser);
app.use(urlencodedParser);
// 5. Input sanitization
app.use(xssSanitizer);
app.use(hppProtection);
app.use(blockPrototypePollution);
app.use(blockSqlInjection);
app.use(enforceFieldLengths);
// 6. Rate limiting
app.use('/api/', apiLimiter);
// 7. Performance metrics
app.use(requestMetrics);
// 8. API routes
app.use('/api/v1', routes);
// 9. API docs
const { mountDocs } = require('./docs/swagger');
mountDocs(app);
// 10. Health check
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'tradecro-api' }));
// 11. Metrics endpoint
app.get('/api/metrics', metricsRoute);
// 12. Sentry error handler
const { sentryErrorHandler } = require('./monitoring/sentry');
app.use(sentryErrorHandler());
// 13. Global error handler (last)
app.use(errorHandler);

module.exports = app;
