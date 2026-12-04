'use strict';

const express = require('express');
const router = express.Router();
const c = require('./events.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/authenticate');
const { optionalAuthenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const v = require('./events.validation');

// GET  /api/v1/events  (public with optional auth for role-based visibility)
router.get('/', optionalAuthenticate, validate({ query: v.eventQuerySchema }), c.listEvents);

// POST /api/v1/events
router.post('/', authenticate, requireRole('ADMIN'), validate({ body: v.createEventSchema }), c.createEvent);

// GET  /api/v1/events/:id
router.get('/:id', optionalAuthenticate, c.getEvent);

// PATCH /api/v1/events/:id
router.patch('/:id', authenticate, requireRole('ADMIN'), validate({ body: v.updateEventSchema }), c.updateEvent);

// DELETE /api/v1/events/:id  (archive or delete)
router.delete('/:id', authenticate, requireRole('ADMIN'), c.deleteEvent);

module.exports = router;
