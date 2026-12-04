'use strict';

/**
 * Module: auth
 * Unit tests for auth validation schemas.
 */

const {
  registerSchema,
  loginSchema,
  resetPasswordSchema,
} = require('./auth.validation');

describe('Auth Validation Schemas', () => {
  describe('registerSchema', () => {
    const validPayload = {
      email: 'user@church.org',
      password: 'Password123!',
      firstName: 'John',
      lastName: 'Doe',
    };

    it('should pass with valid payload', () => {
      const { error } = registerSchema.validate(validPayload);
      expect(error).toBeUndefined();
    });

    it('should reject missing email', () => {
      const { error } = registerSchema.validate({ ...validPayload, email: undefined });
      expect(error).toBeDefined();
    });

    it('should reject invalid email format', () => {
      const { error } = registerSchema.validate({ ...validPayload, email: 'not-an-email' });
      expect(error).toBeDefined();
    });

    it('should reject password shorter than 8 chars', () => {
      const { error } = registerSchema.validate({ ...validPayload, password: 'Abc12!' });
      expect(error).toBeDefined();
    });

    it('should reject password without uppercase', () => {
      const { error } = registerSchema.validate({ ...validPayload, password: 'password123!' });
      expect(error).toBeDefined();
    });

    it('should reject password without number', () => {
      const { error } = registerSchema.validate({ ...validPayload, password: 'PasswordOnly!' });
      expect(error).toBeDefined();
    });

    it('should reject missing firstName', () => {
      const { error } = registerSchema.validate({ ...validPayload, firstName: undefined });
      expect(error).toBeDefined();
    });

    it('should lowercase and trim email', () => {
      const { value } = registerSchema.validate({ ...validPayload, email: '  UPPER@CHURCH.ORG  ' });
      expect(value.email).toBe('upper@church.org');
    });
  });

  describe('loginSchema', () => {
    it('should pass with valid credentials', () => {
      const { error } = loginSchema.validate({ email: 'user@church.org', password: 'any-password' });
      expect(error).toBeUndefined();
    });

    it('should reject missing password', () => {
      const { error } = loginSchema.validate({ email: 'user@church.org' });
      expect(error).toBeDefined();
    });

    it('should reject missing email', () => {
      const { error } = loginSchema.validate({ password: 'somepassword' });
      expect(error).toBeDefined();
    });
  });

  describe('resetPasswordSchema', () => {
    it('should pass with valid token and password', () => {
      const { error } = resetPasswordSchema.validate({ token: 'some-token', password: 'NewPass1!' });
      expect(error).toBeUndefined();
    });

    it('should reject missing token', () => {
      const { error } = resetPasswordSchema.validate({ password: 'NewPass1!' });
      expect(error).toBeDefined();
    });

    it('should reject weak new password', () => {
      const { error } = resetPasswordSchema.validate({ token: 'tkn', password: 'weak' });
      expect(error).toBeDefined();
    });
  });
});
