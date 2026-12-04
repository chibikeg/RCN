'use strict';

const express = require('express');
const router = express.Router();
const c = require('./departments.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/authorize');
const v = require('./departments.validation');

// GET  /api/v1/departments
router.get('/', authenticate, validate({ query: v.deptQuerySchema }), c.listDepartments);

// POST /api/v1/departments
router.post('/', authenticate, requireRole('ADMIN'), validate({ body: v.createDepartmentSchema }), c.createDepartment);

// GET  /api/v1/departments/:id
router.get('/:id', authenticate, c.getDepartment);

// PATCH /api/v1/departments/:id
router.patch('/:id', authenticate, requireRole('ADMIN'), validate({ body: v.updateDepartmentSchema }), c.updateDepartment);

// DELETE /api/v1/departments/:id
router.delete('/:id', authenticate, requireRole('ADMIN'), c.deleteDepartment);

// POST /api/v1/departments/:id/members
router.post('/:id/members', authenticate, requireRole('DEPARTMENT_HEAD'), validate({ body: v.assignMemberSchema }), c.assignMember);

// DELETE /api/v1/departments/:id/members/:memberId
router.delete('/:id/members/:memberId', authenticate, requireRole('DEPARTMENT_HEAD'), c.removeMember);

module.exports = router;
