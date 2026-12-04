'use strict';

const Joi = require('joi');

const userQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  role: Joi.string().valid('MEMBER', 'WORKER', 'DEPARTMENT_HEAD', 'PASTOR', 'ADMIN', 'SUPER_ADMIN').optional(),
  search: Joi.string().trim().max(100).optional(),
  sort: Joi.string().optional(),
});

const updateUserRoleSchema = Joi.object({
  role: Joi.string().valid('MEMBER', 'WORKER', 'DEPARTMENT_HEAD', 'PASTOR', 'ADMIN', 'SUPER_ADMIN').required(),
});

const updateUserStatusSchema = Joi.object({
  isActive: Joi.boolean().required(),
});

module.exports = { userQuerySchema, updateUserRoleSchema, updateUserStatusSchema };

