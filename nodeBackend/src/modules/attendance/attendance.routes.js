'use strict';

const express = require('express');
const router = express.Router();
const c = require('./attendance.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const v = require('./attendance.validation');

// POST /api/v1/attendance
router.post('/', authenticate, requireRole('WORKER'), validate({ body: v.recordAttendanceSchema }), c.recordAttendance);

// POST /api/v1/attendance/bulk
router.post('/bulk', authenticate, requireRole('WORKER'), validate({ body: v.bulkAttendanceSchema }), c.bulkRecord);

// GET  /api/v1/attendance
router.get('/', authenticate, requireRole('WORKER'), validate({ query: v.attendanceQuerySchema }), c.listAttendance);

// GET  /api/v1/attendance/summary
router.get('/summary', authenticate, requireRole('PASTOR'), validate({ query: v.summaryQuerySchema }), c.getAttendanceSummary);

module.exports = router;
