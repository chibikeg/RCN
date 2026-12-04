'use strict';

/**
 * Express application factory.
 * Configures all middleware, routes, and error handling.
 * Kept separate from server.js so tests can import the app without starting the HTTP server.
 */

const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');

const env = require('./config/env');
const logger = require('./config/logger');
const { apiLimiter } = require('./middleware/rateLimiter');
const { errorHandler } = require('./middleware/errorHandler');
const { notFound } = require('./middleware/notFound');
const v1Router = require('./routes/index');
const paymentsWebhookRouter = require('./modules/payments/payments.routes');

const app = express();

// ─────────────────────────────────────────────
// 1. SECURITY HEADERS
// ─────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: env.isProduction ? undefined : false,
  }),
);

// ─────────────────────────────────────────────
// 2. CORS
// ─────────────────────────────────────────────
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      if (env.CORS_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS: Origin "${origin}" is not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Internal-Api-Key'],
  }),
);

// ─────────────────────────────────────────────
// 3. STRIPE WEBHOOK — must come BEFORE json() parser
//    to preserve raw body for signature verification
// ─────────────────────────────────────────────
app.use('/api/v1/payments', paymentsWebhookRouter);

// ─────────────────────────────────────────────
// 4. BODY PARSERS
// ─────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─────────────────────────────────────────────
// 5. COMPRESSION
// ─────────────────────────────────────────────
app.use(compression());

// ─────────────────────────────────────────────
// 6. REQUEST LOGGING
// ─────────────────────────────────────────────
if (!env.isTest) {
  app.use(
    morgan('combined', {
      stream: { write: (message) => logger.info(message.trim()) },
      skip: (req) => req.url === '/api/v1/health',
    }),
  );
}

// ─────────────────────────────────────────────
// 6.5. STATIC FILES (UPLOADS)
// ─────────────────────────────────────────────
app.use('/uploads', express.static(path.resolve(__dirname, '..', env.UPLOAD_DIR)));

// ─────────────────────────────────────────────
// 7. GLOBAL RATE LIMITER
// ─────────────────────────────────────────────
app.use('/api', apiLimiter);

// ─────────────────────────────────────────────
// 8. API ROUTES
// ─────────────────────────────────────────────
app.use('/api/v1', v1Router);

// ─────────────────────────────────────────────
// 9. SWAGGER UI
// ─────────────────────────────────────────────
try {
  const swaggerUi = require('swagger-ui-express');
  const YAML = require('yamljs');
  const path = require('path');
  const swaggerDoc = YAML.load(path.join(__dirname, 'docs', 'openapi.yaml'));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc, {
    customSiteTitle: 'Church API Docs',
    customCss: '.swagger-ui .topbar { display: none }',
  }));
  logger.info('📖  Swagger UI available at /api/docs');
} catch {
  logger.warn('Swagger UI not loaded — openapi.yaml may be missing');
}

// ─────────────────────────────────────────────
// 10. NOT FOUND & ERROR HANDLERS (must be last)
// ─────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
