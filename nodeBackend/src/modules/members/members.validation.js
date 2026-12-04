'use strict';

const Joi = require('joi');

const createMemberSchema = Joi.object({
  profileId: Joi.string().uuid().optional(),
  firstName: Joi.string().trim().max(100).optional(),
  lastName: Joi.string().trim().max(100).optional(),
  email: Joi.string().email().allow('', null).optional(),
  phone: Joi.string().trim().max(30).allow('', null).optional(),
  gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER').allow('', null).optional(),
  departmentId: Joi.string().uuid().allow('', null).optional(),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'VISITOR', 'TRANSFERRED').default('ACTIVE'),
  joinedDate: Joi.date().iso().optional(),
  baptismDate: Joi.date().iso().allow(null).optional(),
  waterBaptism: Joi.boolean().default(false),
  holyGhostBaptism: Joi.boolean().default(false),
  notes: Joi.string().trim().max(2000).allow('', null).optional(),
});

const updateMemberSchema = Joi.object({
  firstName: Joi.string().trim().max(100).optional(),
  lastName: Joi.string().trim().max(100).optional(),
  phone: Joi.string().trim().max(30).allow('', null).optional(),
  gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER').allow('', null).optional(),
  departmentId: Joi.string().uuid().allow('', null).optional(),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'VISITOR', 'TRANSFERRED').optional(),
  joinedDate: Joi.date().iso().optional(),
  baptismDate: Joi.date().iso().allow(null).optional(),
  waterBaptism: Joi.boolean().optional(),
  holyGhostBaptism: Joi.boolean().optional(),
  notes: Joi.string().trim().max(2000).allow('', null).optional(),
});

const memberQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'VISITOR', 'TRANSFERRED').optional(),
  search: Joi.string().trim().max(100).optional(),
  sort: Joi.string().optional(),
});

module.exports = { createMemberSchema, updateMemberSchema, memberQuerySchema };
