'use strict';

const express = require('express');
const router = express.Router();
const c = require('./donations.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/authenticate');
const { optionalAuthenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const v = require('./donations.validation');

// POST /api/v1/donations/checkout
// Raw body needed for Stripe webhook signature, so we handle it separately below
router.post(
  '/checkout',
  optionalAuthenticate,
  validate({ body: v.checkoutSchema }),
  c.initiateCheckout,
);

// GET /api/v1/donations  (admin/pastor only — financial data)
router.get('/', authenticate, requireRole('PASTOR'), validate({ query: v.donationQuerySchema }), c.listDonations);

// GET /api/v1/donations/:id
router.get('/:id', authenticate, requireRole('PASTOR'), c.getDonation);

module.exports = router;
