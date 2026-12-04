'use strict';

const { AuthorizationError } = require('../errors/AppError');

/**
 * Role hierarchy — higher index = more privilege.
 */
const ROLE_HIERARCHY = ['MEMBER', 'WORKER', 'DEPARTMENT_HEAD', 'PASTOR', 'ADMIN', 'SUPER_ADMIN'];

/**
 * Checks whether `userRole` meets or exceeds the minimum required role.
 */
function hasRole(userRole, requiredRole) {
  return ROLE_HIERARCHY.indexOf(userRole) >= ROLE_HIERARCHY.indexOf(requiredRole);
}

/**
 * Middleware factory: requires the user to have at least `minimumRole`.
 * Must be used AFTER the `authenticate` middleware.
 *
 * @param {string} minimumRole - e.g. 'ADMIN', 'PASTOR', 'SUPER_ADMIN'
 */
function requireRole(minimumRole) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AuthorizationError('Authentication required'));
    }
    if (!hasRole(req.user.role, minimumRole)) {
      return next(
        new AuthorizationError(
          `This action requires at least ${minimumRole} privileges`,
        ),
      );
    }
    next();
  };
}

/**
 * Middleware factory: requires the user to have exactly one of the given roles.
 */
function requireAnyRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AuthorizationError('Authentication required'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AuthorizationError('Insufficient permissions'));
    }
    next();
  };
}

module.exports = { requireRole, requireAnyRole, hasRole, ROLE_HIERARCHY };
