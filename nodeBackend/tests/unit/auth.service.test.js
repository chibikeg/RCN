'use strict';

/**
 * Auth service unit tests.
 * Uses Jest mocks for Prisma and bcrypt to avoid requiring a real database.
 */

const bcrypt = require('bcryptjs');

// Mock Prisma before requiring auth service
jest.mock('../../src/config/database', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    $disconnect: jest.fn(),
  },
}));

jest.mock('../../src/config/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
}));

const { prisma } = require('../../src/config/database');
const authService = require('../../src/modules/auth/auth.service');
const {
  ConflictError,
  AuthenticationError,
  BadRequestError,
} = require('../../src/errors/AppError');

describe('Auth Service', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── REGISTER ───────────────────────────────────────────────
  describe('register()', () => {
    it('should register a new user and return user data', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({
        id: 'uuid-001',
        email: 'new@church.org',
        role: 'MEMBER',
        isEmailVerified: false,
        profile: { id: 'p-001', firstName: 'Jane', lastName: 'Doe' },
      });

      const result = await authService.register({
        email: 'new@church.org',
        password: 'Password123!',
        firstName: 'Jane',
        lastName: 'Doe',
      });

      expect(prisma.user.create).toHaveBeenCalledTimes(1);
      expect(result.user.email).toBe('new@church.org');
      expect(result.message).toMatch(/verify/i);
    });

    it('should throw ConflictError if email already exists', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'existing-uuid' });

      await expect(
        authService.register({
          email: 'exists@church.org',
          password: 'Password123!',
          firstName: 'Bob',
          lastName: 'Doe',
        }),
      ).rejects.toThrow(ConflictError);

      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  // ─── LOGIN ──────────────────────────────────────────────────
  describe('login()', () => {
    it('should return tokens for valid credentials', async () => {
      const passwordHash = await bcrypt.hash('Password123!', 4);
      prisma.user.findUnique.mockResolvedValue({
        id: 'uuid-001',
        email: 'user@church.org',
        role: 'MEMBER',
        passwordHash,
        isActive: true,
        profile: { id: 'p-001', firstName: 'John', lastName: 'Doe' },
      });
      prisma.user.update.mockResolvedValue({});

      const result = await authService.login({
        email: 'user@church.org',
        password: 'Password123!',
      });

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.user.email).toBe('user@church.org');
      expect(result.user.passwordHash).toBeUndefined(); // Never exposed
    });

    it('should throw AuthenticationError for wrong password', async () => {
      const passwordHash = await bcrypt.hash('CorrectPassword1!', 4);
      prisma.user.findUnique.mockResolvedValue({
        id: 'uuid-001',
        email: 'user@church.org',
        role: 'MEMBER',
        passwordHash,
        isActive: true,
        profile: { id: 'p-001', firstName: 'John', lastName: 'Doe' },
      });

      await expect(
        authService.login({ email: 'user@church.org', password: 'WrongPassword1!' }),
      ).rejects.toThrow(AuthenticationError);
    });

    it('should throw AuthenticationError for non-existent email', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        authService.login({ email: 'ghost@church.org', password: 'Password123!' }),
      ).rejects.toThrow(AuthenticationError);
    });

    it('should throw AuthenticationError for inactive account', async () => {
      const passwordHash = await bcrypt.hash('Password123!', 4);
      prisma.user.findUnique.mockResolvedValue({
        id: 'uuid-001',
        email: 'inactive@church.org',
        role: 'MEMBER',
        passwordHash,
        isActive: false,
        profile: { id: 'p-001', firstName: 'John', lastName: 'Doe' },
      });

      await expect(
        authService.login({ email: 'inactive@church.org', password: 'Password123!' }),
      ).rejects.toThrow(AuthenticationError);
    });
  });

  // ─── FORGOT PASSWORD ─────────────────────────────────────────
  describe('forgotPassword()', () => {
    it('should silently succeed for non-existent email (prevent enumeration)', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const result = await authService.forgotPassword('ghost@church.org');

      expect(result.message).toMatch(/if an account exists/i);
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should generate reset token for existing user', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'uuid-001', email: 'user@church.org' });
      prisma.user.update.mockResolvedValue({});

      const result = await authService.forgotPassword('user@church.org');

      expect(result.message).toMatch(/if an account exists/i);
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'uuid-001' },
          data: expect.objectContaining({
            resetToken: expect.any(String),
            resetTokenExpiry: expect.any(Date),
          }),
        }),
      );
    });
  });

  // ─── RESET PASSWORD ──────────────────────────────────────────
  describe('resetPassword()', () => {
    it('should throw BadRequestError for invalid token', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        authService.resetPassword('invalid-token', 'NewPassword1!'),
      ).rejects.toThrow(BadRequestError);
    });

    it('should throw BadRequestError for expired token', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'uuid-001',
        resetTokenExpiry: new Date(Date.now() - 1000), // 1 second ago
      });

      await expect(
        authService.resetPassword('expired-token', 'NewPassword1!'),
      ).rejects.toThrow(BadRequestError);
    });

    it('should update password for valid token', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'uuid-001',
        resetTokenExpiry: new Date(Date.now() + 3600000),
      });
      prisma.user.update.mockResolvedValue({});

      await authService.resetPassword('valid-token', 'NewPassword1!');

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            resetToken: null,
            resetTokenExpiry: null,
            refreshTokenHash: null,
          }),
        }),
      );
    });
  });
});
