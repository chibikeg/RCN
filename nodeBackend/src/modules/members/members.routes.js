'use strict';

const express = require('express');
const router = express.Router();
const controller = require('./members.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const { createMemberSchema, updateMemberSchema, memberQuerySchema } = require('./members.validation');

// GET /api/v1/members
router.get('/', authenticate, requireRole('WORKER'), validate({ query: memberQuerySchema }), controller.listMembers);

// POST /api/v1/members
router.post('/', authenticate, requireRole('ADMIN'), validate({ body: createMemberSchema }), controller.createMember);

// GET /api/v1/members/:id
router.get('/:id', authenticate, requireRole('WORKER'), controller.getMember);

// PATCH /api/v1/members/:id
router.patch('/:id', authenticate, requireRole('ADMIN'), validate({ body: updateMemberSchema }), controller.updateMember);

// DELETE /api/v1/members/:id
router.delete('/:id', authenticate, requireRole('ADMIN'), controller.deleteMember);

module.exports = router;
