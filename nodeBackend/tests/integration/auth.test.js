'use strict';

/**
 * Integration tests for the Auth HTTP endpoints.
 * Uses Supertest against the Express app with a MOCKED database layer.
 * No real database connection is required.
 */

const request = require('supertest');
const bcrypt = require('bcryptjs');

// Mock database before requiring app
jest.mock('../../src/config/database', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    profile: { findUnique: jest.fn() },
    $disconnect: jest.fn(),
  },
  connectDatabase: jest.fn().mockResolvedValue(undefined),
  disconnectDatabase: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../src/config/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
}));

const { prisma } = require('../../src/config/database');
const app = require('../../src/app');

const API = '/api/v1/auth';

describe('POST /auth/register', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should return 201 with user data for valid registration', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 'uuid-001',
      email: 'newuser@church.org',
      role: 'MEMBER',
      isEmailVerified: false,
      profile: { id: 'p-001', firstName: 'Jane', lastName: 'Doe' },
    });

    const res = await request(app).post(`${API}/register`).send({
      email: 'newuser@church.org',
      password: 'Password123!',
      firstName: 'Jane',
      lastName: 'Doe',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('newuser@church.org');
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('should return 422 for missing required fields', async () => {
    const res = await request(app).post(`${API}/register`).send({ email: 'incomplete@church.org' });
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('should return 422 for weak password', async () => {
    const res = await request(app).post(`${API}/register`).send({
      email: 'test@church.org',
      password: 'weak',
      firstName: 'Test',
      lastName: 'User',
    });
    expect(res.status).toBe(422);
  });

  it('should return 409 when email already exists', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'existing' });

    const res = await request(app).post(`${API}/register`).send({
      email: 'exists@church.org',
      password: 'Password123!',
      firstName: 'Bob',
      lastName: 'Existing',
    });

    expect(res.status).toBe(409);
    expect(res.body.code).toBe('CONFLICT');
  });
});

describe('POST /auth/login', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should return 200 with tokens for valid credentials', async () => {
    const hash = await bcrypt.hash('Password123!', 4);
    prisma.user.findUnique.mockResolvedValue({
      id: 'uuid-001',
      email: 'user@church.org',
      role: 'MEMBER',
      passwordHash: hash,
      isActive: true,
      profile: { id: 'p-001', firstName: 'John', lastName: 'Doe' },
    });
    prisma.user.update.mockResolvedValue({});

    const res = await request(app).post(`${API}/login`).send({
      email: 'user@church.org',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('should return 401 for wrong password', async () => {
    const hash = await bcrypt.hash('Correct1!', 4);
    prisma.user.findUnique.mockResolvedValue({
      id: 'uuid-001',
      email: 'user@church.org',
      role: 'MEMBER',
      passwordHash: hash,
      isActive: true,
      profile: { id: 'p-001', firstName: 'John', lastName: 'Doe' },
    });

    const res = await request(app).post(`${API}/login`).send({
      email: 'user@church.org',
      password: 'Wrong1!',
    });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTHENTICATION_ERROR');
  });

  it('should return 401 for non-existent user', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    const res = await request(app).post(`${API}/login`).send({
      email: 'ghost@church.org',
      password: 'Password123!',
    });

    expect(res.status).toBe(401);
  });

  it('should return 422 for missing email', async () => {
    const res = await request(app).post(`${API}/login`).send({ password: 'Password123!' });
    expect(res.status).toBe(422);
  });
});

describe('GET /auth/me', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should return 401 when no token is provided', async () => {
    const res = await request(app).get(`${API}/me`);
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTHENTICATION_ERROR');
  });

  it('should return 401 for an invalid token', async () => {
    const res = await request(app)
      .get(`${API}/me`)
      .set('Authorization', 'Bearer invalid.token.here');
    expect(res.status).toBe(401);
  });

  it('should return 200 with user info for valid token', async () => {
    const { makeToken } = require('../helpers/testHelpers');
    const user = {
      id: 'uuid-001',
      email: 'user@church.org',
      role: 'MEMBER',
      isActive: true,
      isEmailVerified: true,
      profile: { id: 'p-001', firstName: 'John', lastName: 'Doe' },
    };
    prisma.user.findUnique.mockResolvedValue(user);

    const token = makeToken(user);
    const res = await request(app).get(`${API}/me`).set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('user@church.org');
    expect(res.body.data.passwordHash).toBeUndefined();
  });
});

describe('Error handling', () => {
  it('should return 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/nonexistent-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('should return 404 with correct format', async () => {
    const res = await request(app).delete('/api/v1/auth/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });
});
