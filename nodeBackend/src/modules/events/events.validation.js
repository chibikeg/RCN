'use strict';

const Joi = require('joi');

const createEventSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200).required(),
  description: Joi.string().trim().max(5000).allow('', null).optional(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).allow(null).optional(),
  location: Joi.string().trim().max(300).allow('', null).optional(),
  imageUrl: Joi.string().allow('', null).optional(),
  category: Joi.string().trim().max(100).allow('', null).optional(),
  status: Joi.string().valid('DRAFT', 'PUBLISHED', 'CANCELLED', 'ARCHIVED').default('PUBLISHED'),
});

const updateEventSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200).optional(),
  description: Joi.string().trim().max(5000).allow('', null).optional(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().allow(null).optional(),
  location: Joi.string().trim().max(300).allow('', null).optional(),
  imageUrl: Joi.string().allow('', null).optional(),
  category: Joi.string().trim().max(100).allow('', null).optional(),
  status: Joi.string().valid('DRAFT', 'PUBLISHED', 'CANCELLED', 'ARCHIVED').optional(),
});

const eventQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('DRAFT', 'PUBLISHED', 'CANCELLED', 'ARCHIVED').optional(),
  category: Joi.string().trim().max(100).optional(),
  search: Joi.string().trim().max(100).optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
  sort: Joi.string().optional(),
});

module.exports = { createEventSchema, updateEventSchema, eventQuerySchema };
