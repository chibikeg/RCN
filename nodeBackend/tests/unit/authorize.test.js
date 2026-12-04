'use strict';

/**
 * Authorization middleware unit tests.
 */

jest.mock('../../src/config/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
}));

const { requireRole, hasRole } = require('../../src/middleware/authorize');
const { AuthorizationError } = require('../../src/errors/AppError');

describe('authorize middleware', () => {
  describe('hasRole()', () => {
    it('SUPER_ADMIN has all roles', () => {
      expect(hasRole('SUPER_ADMIN', 'MEMBER')).toBe(true);
      expect(hasRole('SUPER_ADMIN', 'ADMIN')).toBe(true);
      expect(hasRole('SUPER_ADMIN', 'SUPER_ADMIN')).toBe(true);
    });

    it('MEMBER does not have ADMIN role', () => {
      expect(hasRole('MEMBER', 'ADMIN')).toBe(false);
    });

    it('PASTOR has WORKER and MEMBER roles', () => {
      expect(hasRole('PASTOR', 'WORKER')).toBe(true);
      expect(hasRole('PASTOR', 'MEMBER')).toBe(true);
    });

    it('ADMIN does not have SUPER_ADMIN', () => {
      expect(hasRole('ADMIN', 'SUPER_ADMIN')).toBe(false);
    });
  });

  describe('requireRole() middleware', () => {
    function makeReq(role) {
      return { user: { id: 'uid', role } };
    }

    it('should call next() when user has sufficient role', () => {
      const next = jest.fn();
      const middleware = requireRole('WORKER');
      middleware(makeReq('ADMIN'), {}, next);
      expect(next).toHaveBeenCalledWith();
    });

    it('should call next(AuthorizationError) when user lacks role', () => {
      const next = jest.fn();
      const middleware = requireRole('ADMIN');
      middleware(makeReq('MEMBER'), {}, next);
      expect(next).toHaveBeenCalledWith(expect.any(AuthorizationError));
    });

    it('should call next(AuthorizationError) when user is not attached', () => {
      const next = jest.fn();
      const middleware = requireRole('MEMBER');
      middleware({ user: null }, {}, next);
      expect(next).toHaveBeenCalledWith(expect.any(AuthorizationError));
    });
  });
});
