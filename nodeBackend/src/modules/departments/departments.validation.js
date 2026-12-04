'use strict';

const Joi = require('joi');

const createDepartmentSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().max(500).allow('', null).optional(),
  headId: Joi.string().uuid().allow(null).optional(),
});

const updateDepartmentSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).optional(),
  description: Joi.string().trim().max(500).allow('', null).optional(),
  headId: Joi.string().uuid().allow(null).optional(),
  isActive: Joi.boolean().optional(),
});

const assignMemberSchema = Joi.object({
  memberId: Joi.string().uuid().required(),
  role: Joi.string().trim().max(100).default('MEMBER'),
});

const deptQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().trim().max(100).optional(),
  isActive: Joi.boolean().optional(),
});

module.exports = {
  createDepartmentSchema,
  updateDepartmentSchema,
  assignMemberSchema,
  deptQuerySchema,
};
