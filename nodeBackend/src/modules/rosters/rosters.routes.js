'use strict';

const express = require('express');
const router = express.Router();
const c = require('./rosters.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const v = require('./rosters.validation');

router.get('/', authenticate, requireRole('WORKER'), validate({ query: v.rosterQuerySchema }), c.listRosters);
router.post('/', authenticate, requireRole('DEPARTMENT_HEAD'), validate({ body: v.createRosterSchema }), c.createRoster);
router.get('/:id', authenticate, requireRole('WORKER'), c.getRoster);
router.patch('/:id', authenticate, requireRole('DEPARTMENT_HEAD'), validate({ body: v.updateRosterSchema }), c.updateRoster);
router.delete('/:id', authenticate, requireRole('ADMIN'), c.deleteRoster);

module.exports = router;
