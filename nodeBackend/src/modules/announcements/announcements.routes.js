'use strict';

const express = require('express');
const router = express.Router();
const c = require('./announcements.controller');
const { validate } = require('../../middleware/validate');
const { optionalAuthenticate, authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const v = require('./announcements.validation');

router.get('/', optionalAuthenticate, validate({ query: v.announcementQuerySchema }), c.listAnnouncements);
router.post('/', authenticate, requireRole('ADMIN'), validate({ body: v.createAnnouncementSchema }), c.createAnnouncement);
router.get('/:id', optionalAuthenticate, c.getAnnouncement);
router.patch('/:id', authenticate, requireRole('ADMIN'), validate({ body: v.updateAnnouncementSchema }), c.updateAnnouncement);
router.delete('/:id', authenticate, requireRole('ADMIN'), c.deleteAnnouncement);

module.exports = router;
