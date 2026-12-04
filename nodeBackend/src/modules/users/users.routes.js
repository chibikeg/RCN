'use strict';

const express = require('express');
const router = express.Router();
const controller = require('./users.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const { userQuerySchema, updateUserRoleSchema, updateUserStatusSchema } = require('./users.validation');

// GET /api/v1/users (Admin+)
router.get('/', authenticate, requireRole('ADMIN'), validate({ query: userQuerySchema }), controller.listUsers);

// GET /api/v1/users/:id (Admin+)
router.get('/:id', authenticate, requireRole('ADMIN'), controller.getUser);

// PATCH /api/v1/users/:id/role (Super Admin only)
router.patch('/:id/role', authenticate, requireRole('SUPER_ADMIN'), validate({ body: updateUserRoleSchema }), controller.updateUserRole);

// PATCH /api/v1/users/:id/status (Admin+)
router.patch('/:id/status', authenticate, requireRole('ADMIN'), validate({ body: updateUserStatusSchema }), controller.updateUserStatus);

module.exports = router;

