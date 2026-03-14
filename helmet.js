// Sentry MUST be initialized before anything else
const { initSentry } = require('./monitoring/sentry');
initSentry();

require('dotenv').config();
const app    = require('./app');
const { sequelize } = require('./config/database');
const logger = require('./utils/logger');
const { runMigrations } = require('./utils/runMigrations');
const { attachDbMetrics, startPeriodicMetrics } = require('./monitoring/metrics');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established.');

    // Run migrations automatically (safe to re-run)
    await runMigrations();

    // Attach DB query performance tracking
    attachDbMetrics(sequelize);

    app.listen(PORT, () => {
      logger.info(`TradeCRO API running on port ${PORT}`, {
        env:     process.env.NODE_ENV,
        version: process.env.npm_package_version,
      });
    });

    // Log metrics summary every 5 minutes
    startPeriodicMetrics();

  } catch (err) {
    logger.error('Failed to start server:', { err });
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received — shutting down gracefully');
  await sequelize.close();
  process.exit(0);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason: String(reason) });
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { err });
  process.exit(1);
});

start();
