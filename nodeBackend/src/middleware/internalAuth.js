'use strict';

const env = require('../config/env');
const { AuthenticationError } = require('../errors/AppError');

/**
 * Middleware to verify requests from the Python internal service.
 * The Python service must send the shared key in X-Internal-Api-Key header.
 */
function internalServiceAuth(req, _res, next) {
  if (!env.PYTHON_SERVICE_API_KEY) {
    return next(new AuthenticationError('Internal API key not configured'));
  }
  const apiKey = req.headers['x-internal-api-key'];
  if (!apiKey || apiKey !== env.PYTHON_SERVICE_API_KEY) {
    return next(new AuthenticationError('Invalid internal API key'));
  }
  next();
}

module.exports = { internalServiceAuth };
