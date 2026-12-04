'use strict';

/**
 * Payments webhook router.
 * IMPORTANT: This router must be mounted BEFORE express.json() middleware
 * so that req.body is the raw Buffer needed for Stripe signature verification.
 * See app.js for the mount order.
 */

const express = require('express');
const router = express.Router();
const donationsController = require('../donations/donations.controller');
const { webhookLimiter } = require('../../middleware/rateLimiter');

// POST /api/v1/payments/webhook
router.post(
  '/webhook',
  webhookLimiter,
  express.raw({ type: 'application/json' }),
  donationsController.handleWebhook,
);

module.exports = router;
