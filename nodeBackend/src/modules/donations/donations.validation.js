'use strict';

const Joi = require('joi');

const checkoutSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required().label('Amount'),
  currency: Joi.string().length(3).uppercase().default('NGN').label('Currency'),
  purpose: Joi.string().trim().max(200).required().label('Purpose'),
  donorName: Joi.string().trim().max(200).allow('', null).optional(),
  donorEmail: Joi.string().email().lowercase().allow('', null).optional(),
  isAnonymous: Joi.boolean().optional(),
  successUrl: Joi.string().uri().optional().default('http://localhost:5173/give?status=success').label('Success URL'),
  cancelUrl: Joi.string().uri().optional().default('http://localhost:5173/give?status=cancel').label('Cancel URL'),
});

const donationQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED').optional(),
  purpose: Joi.string().trim().max(200).optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
  sort: Joi.string().optional(),
});

module.exports = { checkoutSchema, donationQuerySchema };
