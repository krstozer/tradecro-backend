// src/monitoring/sentry.js
// Initializes Sentry for error tracking, performance monitoring,
// and profiling. Must be required BEFORE any other app code.
//
// Setup:
//   1. Create a project at sentry.io
//   2. Add SENTRY_DSN to .env
//   3. require('./monitoring/sentry') as the very first line of src/index.js

const logger = require('../utils/logger');

let Sentry = null;

function initSentry() {
  if (!process.env.SENTRY_DSN) {
    logger.info('Sentry DSN not set — error tracking disabled');
    return null;
  }
  if (process.env.NODE_ENV === 'test') return null;

  try {
    Sentry = require('@sentry/node');
    const { nodeProfilingIntegration } = require('@sentry/profiling-node');

    Sentry.init({
      dsn: process.env.SENTRY_DSN,

      environment: process.env.NODE_ENV || 'development',
      release:     process.env.APP_VERSION || 'tradecro@1.0.0',

      // Capture 100% of errors, 10% of transactions in production
      tracesSampleRate:   process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
      profilesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

      integrations: [
        // Automatic performance tracing
        Sentry.httpIntegration(),
        Sentry.expressIntegration(),
        nodeProfilingIntegration(),
      ],

      // Scrub sensitive fields from error reports
      beforeSend(event) {
        if (event.request?.data) {
          const scrub = ['password', 'passwordHash', 'token', 'authorization'];
          scrub.forEach(field => {
            if (event.request.data[field]) event.request.data[field] = '[REDACTED]';
          });
        }
        return event;
      },

      // Don't send 4xx client errors to Sentry — only server errors
      ignoreErrors: [
        'UnauthorizedError',
        'ValidationError',
        /^4\d{2}/,
      ],
    });

    logger.info('Sentry initialized', { env: process.env.NODE_ENV });
    return Sentry;
  } catch (err) {
    logger.warn(`Sentry init failed: ${err.message}`);
    return null;
  }
}

function getSentry() { return Sentry; }

// ── Express error handler ─────────────────────────────────────────────────────
// Must be registered AFTER all routes, BEFORE the custom errorHandler
function sentryErrorHandler() {
  if (!Sentry) return (err, req, res, next) => next(err);
  return Sentry.expressErrorHandler({
    shouldHandleError(error) {
      // Only report 5xx errors to Sentry
      return !error.status || error.status >= 500;
    },
  });
}

// ── Manual capture helpers ────────────────────────────────────────────────────
function captureException(err, context = {}) {
  if (!Sentry) return;
  Sentry.withScope(scope => {
    Object.entries(context).forEach(([k, v]) => scope.setExtra(k, v));
    Sentry.captureException(err);
  });
}

function captureMessage(msg, level = 'info', context = {}) {
  if (!Sentry) return;
  Sentry.withScope(scope => {
    scope.setLevel(level);
    Object.entries(context).forEach(([k, v]) => scope.setExtra(k, v));
    Sentry.captureMessage(msg);
  });
}

module.exports = { initSentry, getSentry, sentryErrorHandler, captureException, captureMessage };
