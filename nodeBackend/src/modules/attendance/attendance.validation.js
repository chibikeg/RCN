'use strict';

const Joi = require('joi');

const recordAttendanceSchema = Joi.object({
  memberId: Joi.string().uuid().allow(null).optional(),
  eventId: Joi.string().uuid().allow(null).optional(),
  serviceDate: Joi.date().iso().required(),
  attendanceType: Joi.string()
    .valid('SUNDAY_SERVICE', 'MIDWEEK', 'SPECIAL_EVENT', 'DEPARTMENT')
    .default('SUNDAY_SERVICE'),
  notes: Joi.string().trim().max(500).allow('', null).optional(),
});

const bulkAttendanceSchema = Joi.object({
  records: Joi.array()
    .items(
      Joi.object({
        memberId: Joi.string().uuid().allow(null).optional(),
        eventId: Joi.string().uuid().allow(null).optional(),
        serviceDate: Joi.date().iso().required(),
        attendanceType: Joi.string()
          .valid('SUNDAY_SERVICE', 'MIDWEEK', 'SPECIAL_EVENT', 'DEPARTMENT')
          .default('SUNDAY_SERVICE'),
        notes: Joi.string().trim().max(500).allow('', null).optional(),
      }),
    )
    .min(1)
    .max(500)
    .required(),
});

const attendanceQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  memberId: Joi.string().uuid().optional(),
  eventId: Joi.string().uuid().optional(),
  attendanceType: Joi.string().valid('SUNDAY_SERVICE', 'MIDWEEK', 'SPECIAL_EVENT', 'DEPARTMENT').optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
  sort: Joi.string().optional(),
});

const summaryQuerySchema = Joi.object({
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
  attendanceType: Joi.string().valid('SUNDAY_SERVICE', 'MIDWEEK', 'SPECIAL_EVENT', 'DEPARTMENT').optional(),
});

module.exports = {
  recordAttendanceSchema,
  bulkAttendanceSchema,
  attendanceQuerySchema,
  summaryQuerySchema,
};
