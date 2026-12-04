'use strict';

/**
 * Standard API response helpers.
 * All controllers should use these to ensure a consistent response format.
 */

/**
 * Send a successful response.
 * @param {object} res - Express response object
 * @param {object} opts
 * @param {any}    opts.data     - The response payload
 * @param {string} opts.message  - Human-readable message
 * @param {number} opts.status   - HTTP status code (default 200)
 */
function success(res, { data = null, message = 'Request completed successfully', status = 200 } = {}) {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
}

/**
 * Send a paginated list response.
 */
function paginated(res, { data, total, page, limit, message = 'Request completed successfully' }) {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
}

/**
 * Send a created (201) response.
 */
function created(res, { data = null, message = 'Resource created successfully' } = {}) {
  return success(res, { data, message, status: 201 });
}

/**
 * Send a no-content (204) response.
 */
function noContent(res) {
  return res.status(204).send();
}

module.exports = { success, paginated, created, noContent };
