'use strict';

const express = require('express');
const router = express.Router();
const controller = require('./profiles.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const upload = require('../../middleware/upload');
const { updateProfileSchema } = require('./profiles.validation');

// GET  /api/v1/profiles/me
router.get('/me', authenticate, controller.getMyProfile);

// PATCH /api/v1/profiles/me
router.patch('/me', authenticate, validate({ body: updateProfileSchema }), controller.updateMyProfile);

// POST /api/v1/profiles/me/avatar
router.post('/me/avatar', authenticate, upload.single('avatar'), controller.uploadAvatar);

// GET  /api/v1/profiles/:id  (admin+)
router.get('/:id', authenticate, requireRole('ADMIN'), controller.getProfile);

// PATCH /api/v1/profiles/:id  (admin can update any)
router.patch('/:id', authenticate, requireRole('ADMIN'), validate({ body: updateProfileSchema }), controller.updateProfile);

module.exports = router;
