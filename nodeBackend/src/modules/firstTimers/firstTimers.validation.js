'use strict';

const Joi = require('joi');

const createFirstTimerSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(100).required(),
  lastName: Joi.string().trim().min(2).max(100).required(),
  phone: Joi.string().trim().max(20).allow('', null).optional(),
  email: Joi.string().email().lowercase().allow('', null).optional(),
  address: Joi.string().trim().max(500).allow('', null).optional(),
  serviceDate: Joi.date().iso().required(),
  status: Joi.string().valid('NEW', 'CONTACTED', 'FOLLOWING_UP', 'CONVERTED', 'CLOSED').default('NEW'),
  followUpNotes: Joi.string().trim().max(2000).allow('', null).optional(),
  assignedToId: Joi.string().uuid().allow(null).optional(),
});

const updateFirstTimerSchema = Joi.object({
  status: Joi.string().valid('NEW', 'CONTACTED', 'FOLLOWING_UP', 'CONVERTED', 'CLOSED').optional(),
  followUpNotes: Joi.string().trim().max(2000).allow('', null).optional(),
  assignedToId: Joi.string().uuid().allow(null).optional(),
  convertedAt: Joi.date().iso().allow(null).optional(),
  phone: Joi.string().trim().max(20).allow('', null).optional(),
  email: Joi.string().email().lowercase().allow('', null).optional(),
  address: Joi.string().trim().max(500).allow('', null).optional(),
});

const firstTimerQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('NEW', 'CONTACTED', 'FOLLOWING_UP', 'CONVERTED', 'CLOSED').optional(),
  search: Joi.string().trim().max(100).optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
  sort: Joi.string().optional(),
});

module.exports = { createFirstTimerSchema, updateFirstTimerSchema, firstTimerQuerySchema };
