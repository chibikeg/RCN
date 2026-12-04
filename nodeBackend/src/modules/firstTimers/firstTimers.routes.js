'use strict';

const express = require('express');
const router = express.Router();
const c = require('./firstTimers.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const v = require('./firstTimers.validation');

// POST /api/v1/first-timers  (workers can register)
router.post('/', authenticate, requireRole('WORKER'), validate({ body: v.createFirstTimerSchema }), c.registerFirstTimer);

// GET  /api/v1/first-timers  (workers can list)
router.get('/', authenticate, requireRole('WORKER'), validate({ query: v.firstTimerQuerySchema }), c.listFirstTimers);

// GET  /api/v1/first-timers/:id
router.get('/:id', authenticate, requireRole('WORKER'), c.getFirstTimer);

// PATCH /api/v1/first-timers/:id
router.patch('/:id', authenticate, requireRole('WORKER'), validate({ body: v.updateFirstTimerSchema }), c.updateFirstTimer);

module.exports = router;
