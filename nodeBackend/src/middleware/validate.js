'use strict';

const { ValidationError } = require('../errors/AppError');

/**
 * Middleware factory for Joi schema validation.
 * Validates req.body, req.params, and/or req.query.
 *
 * @param {object} schemas - { body?, params?, query? } — Joi schemas
 */
function validate(schemas) {
  return (req, _res, next) => {
    const errors = [];

    for (const [target, schema] of Object.entries(schemas)) {
      if (!schema) continue;
      const { error, value } = schema.validate(req[target], {
        abortEarly: false,
        stripUnknown: true,
        convert: true,
      });

      if (error) {
        errors.push(
          ...error.details.map((d) => ({
            field: d.path.join('.'),
            message: d.message.replace(/['"]/g, ''),
          })),
        );
      } else {
        // Overwrite req[target] with the sanitized value
        req[target] = value;
      }
    }

    if (errors.length > 0) {
      return next(new ValidationError('Validation failed', errors));
    }

    next();
  };
}

module.exports = { validate };
