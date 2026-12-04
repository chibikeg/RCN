'use strict';

const Joi = require('joi');

const createAnnouncementSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200).required(),
  body: Joi.string().trim().min(5).max(10000).optional(),
  content: Joi.string().trim().min(5).max(10000).optional(),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH').optional(),
  category: Joi.string().trim().max(100).optional(),
  audience: Joi.string().trim().max(100).optional(),
  departmentId: Joi.string().allow('', null).optional(),
  imageUrl: Joi.string().allow('', null).optional(),
  status: Joi.string().valid('DRAFT', 'PUBLISHED', 'ARCHIVED').default('PUBLISHED'),
  publishedAt: Joi.date().iso().allow(null).optional(),
  expiresAt: Joi.date().iso().allow(null).optional(),
}).or('body', 'content');

const updateAnnouncementSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200).optional(),
  body: Joi.string().trim().min(5).max(10000).optional(),
  content: Joi.string().trim().min(5).max(10000).optional(),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH').optional(),
  category: Joi.string().trim().max(100).optional(),
  audience: Joi.string().trim().max(100).optional(),
  departmentId: Joi.string().allow('', null).optional(),
  imageUrl: Joi.string().allow('', null).optional(),
  status: Joi.string().valid('DRAFT', 'PUBLISHED', 'ARCHIVED').optional(),
  publishedAt: Joi.date().iso().allow(null).optional(),
  expiresAt: Joi.date().iso().allow(null).optional(),
});

const announcementQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('DRAFT', 'PUBLISHED', 'ARCHIVED').optional(),
  search: Joi.string().trim().max(100).optional(),
  sort: Joi.string().optional(),
});

module.exports = { createAnnouncementSchema, updateAnnouncementSchema, announcementQuerySchema };
