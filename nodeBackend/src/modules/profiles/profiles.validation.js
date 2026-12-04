'use strict';

const Joi = require('joi');

const updateProfileSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(100).optional(),
  lastName: Joi.string().trim().min(2).max(100).optional(),
  phone: Joi.string().trim().max(30).allow('', null).optional(),
  address: Joi.string().trim().max(500).allow('', null).optional(),
  dateOfBirth: Joi.date().iso().max('now').allow(null).optional(),
  gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER').allow('', null).optional(),
  bio: Joi.string().trim().max(1000).allow('', null).optional(),
  avatarUrl: Joi.string().allow('', null).optional(),
});

module.exports = { updateProfileSchema };
