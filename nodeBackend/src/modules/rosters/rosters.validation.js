'use strict';

const Joi = require('joi');

const assignmentSchema = Joi.object({
  profileId: Joi.string().uuid().required(),
  role: Joi.string().trim().max(100).required(),
  notes: Joi.string().trim().max(500).allow('', null).optional(),
});

const createRosterSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200).required(),
  serviceDate: Joi.date().iso().required(),
  description: Joi.string().trim().max(1000).allow('', null).optional(),
  departmentId: Joi.string().uuid().allow(null).optional(),
  assignments: Joi.array().items(assignmentSchema).optional(),
});

const updateRosterSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200).optional(),
  serviceDate: Joi.date().iso().optional(),
  description: Joi.string().trim().max(1000).allow('', null).optional(),
  departmentId: Joi.string().uuid().allow(null).optional(),
  assignments: Joi.array().items(assignmentSchema).optional(),
});

const rosterQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  departmentId: Joi.string().uuid().optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
  sort: Joi.string().optional(),
});

module.exports = { createRosterSchema, updateRosterSchema, rosterQuerySchema };
