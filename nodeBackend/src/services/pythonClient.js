'use strict';

/**
 * HTTP client for communicating with the Python/Django backend.
 * All requests include the shared internal API key.
 *
 * The Python service is expected to be running at PYTHON_SERVICE_URL.
 * This client is a thin adapter — all callers should handle ExternalServiceError.
 */

const axios = require('axios');
const env = require('../config/env');
const logger = require('../config/logger');

const pythonClient = axios.create({
  baseURL: env.PYTHON_SERVICE_URL,
  timeout: 30000, // 30 seconds — transcription jobs can take time
  headers: {
    'Content-Type': 'application/json',
    'X-Internal-Api-Key': env.PYTHON_SERVICE_API_KEY,
  },
});

// Request interceptor for logging
pythonClient.interceptors.request.use((config) => {
  logger.debug({ method: config.method?.toUpperCase(), url: config.url }, 'Python service request');
  return config;
});

// Response interceptor for logging
pythonClient.interceptors.response.use(
  (response) => {
    logger.debug(
      { status: response.status, url: response.config.url },
      'Python service response',
    );
    return response;
  },
  (error) => {
    logger.warn(
      {
        status: error.response?.status,
        url: error.config?.url,
        message: error.message,
      },
      'Python service error',
    );
    return Promise.reject(error);
  },
);

module.exports = pythonClient;
