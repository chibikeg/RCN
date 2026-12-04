'use strict';

/**
 * Central route registry.
 * All API v1 routes are registered here and mounted in app.js.
 */

const express = require('express');
const router = express.Router();

const authRoutes         = require('../modules/auth/auth.routes');
const profilesRoutes     = require('../modules/profiles/profiles.routes');
const membersRoutes      = require('../modules/members/members.routes');
const departmentsRoutes  = require('../modules/departments/departments.routes');
const eventsRoutes       = require('../modules/events/events.routes');
const announcementsRoutes = require('../modules/announcements/announcements.routes');
const attendanceRoutes   = require('../modules/attendance/attendance.routes');
const firstTimersRoutes  = require('../modules/firstTimers/firstTimers.routes');
const rostersRoutes      = require('../modules/rosters/rosters.routes');
const sermonsRoutes      = require('../modules/sermons/sermons.routes');
const donationsRoutes    = require('../modules/donations/donations.routes');
const usersRoutes        = require('../modules/users/users.routes');
const contactRoutes      = require('../modules/contact/contact.routes');

// Health check
router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Church backend is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

router.use('/auth',          authRoutes);
router.use('/profiles',      profilesRoutes);
router.use('/members',       membersRoutes);
router.use('/departments',   departmentsRoutes);
router.use('/events',        eventsRoutes);
router.use('/announcements', announcementsRoutes);
router.use('/attendance',    attendanceRoutes);
router.use('/first-timers',  firstTimersRoutes);
router.use('/rosters',       rostersRoutes);
router.use('/sermons',       sermonsRoutes);
router.use('/donations',     donationsRoutes);
router.use('/users',         usersRoutes);
router.use('/contact',       contactRoutes);

module.exports = router;
