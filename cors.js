// src/docs/swagger.js
// Mounts Swagger UI at /api/docs
// Only enabled when ENABLE_DOCS=true or in non-production environments

const swaggerUi = require('swagger-ui-express');
const spec      = require('./openapi');

const swaggerOptions = {
  customSiteTitle: 'TradeCRO API Docs',
  customCss: `
    .swagger-ui .topbar { background-color: #0D0F12; }
    .swagger-ui .topbar .link { color: #4AE89A; }
    .swagger-ui .info .title { color: #F0F2F5; }
    .swagger-ui .scheme-container { background: #161A1F; padding: 16px; }
  `,
  swaggerOptions: {
    persistAuthorization: true,   // keep token across page refreshes
    displayRequestDuration: true, // show response time
    filter: true,                 // enable search/filter
    tryItOutEnabled: true,        // "Try it out" on by default
  },
};

function mountDocs(app) {
  const isDev  = process.env.NODE_ENV !== 'production';
  const docsOn = process.env.ENABLE_DOCS === 'true' || isDev;

  if (!docsOn) return;

  // Serve the raw JSON spec (useful for importing into Postman / Insomnia)
  app.get('/api/docs/spec.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify(spec, null, 2));
  });

  // Serve Swagger UI
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(spec, swaggerOptions));

  const logger = require('../utils/logger');
  logger.info(`API docs available at /api/docs`);
}

module.exports = { mountDocs };
