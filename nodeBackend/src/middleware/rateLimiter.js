'use strict';

const rateLimit = require('express-rate-limit');
const env = require('../config/env');

/**
 * General API rate limiter.
 */
const apiLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  skip: () => env.isTest,
});

/**
 * Stricter limiter for auth endpoints (login, register, password reset).
 */
const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.',
    code: 'AUTH_RATE_LIMIT_EXCEEDED',
  },
  skip: () => env.isTest,
});

/**
 * Strict limiter for webhook endpoints.
 */
const webhookLimiter = rateLimit({
  windowMs: 60000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.isTest,
});

module.exports = { apiLimiter, authLimiter, webhookLimiter };
