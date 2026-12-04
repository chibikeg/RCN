'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { prisma } = require('../../config/database');
const env = require('../../config/env');
const { AuthenticationError, ConflictError, BadRequestError, NotFoundError } = require('../../errors/AppError');
const logger = require('../../config/logger');

/**
 * Generate a JWT access token.
 */
function generateAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN },
  );
}

/**
 * Generate a JWT refresh token.
 */
function generateRefreshToken(user) {
  return jwt.sign(
    { sub: user.id },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN },
  );
}

/**
 * Register a new user with profile.
 */
async function register({ email, password, firstName, lastName, phone }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  const emailVerifyToken = crypto.randomBytes(32).toString('hex');

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      emailVerifyToken,
      profile: {
        create: { firstName, lastName, phone },
      },
    },
    select: {
      id: true,
      email: true,
      role: true,
      isEmailVerified: true,
      profile: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  logger.info({ userId: user.id }, 'User registered');

  // In production, send verification email here using SMTP.
  // For now, return the token in dev mode for convenience.
  const verifyUrl = `${env.APP_URL}/api/v1/auth/verify-email?token=${emailVerifyToken}`;

  return {
    user,
    message: 'Registration successful. Please verify your email.',
    ...(env.isDevelopment && { verifyUrl }),
  };
}

/**
 * Log in a user and return access + refresh tokens.
 */
async function login({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      role: true,
      passwordHash: true,
      isActive: true,
      profile: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  if (!user) {
    // Use the same error message to prevent user enumeration
    throw new AuthenticationError('Invalid email or password');
  }

  if (!user.isActive) {
    throw new AuthenticationError('Your account has been deactivated. Contact an administrator.');
  }

  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    throw new AuthenticationError('Invalid email or password');
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  const refreshHash = await bcrypt.hash(refreshToken, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      refreshTokenHash: refreshHash,
      lastLoginAt: new Date(),
    },
  });

  logger.info({ userId: user.id }, 'User logged in');

  const { passwordHash: _passwordHash, ...safeUser } = user;

  return {
    accessToken,
    refreshToken,
    user: safeUser,
  };
}

/**
 * Refresh access token using a valid refresh token.
 */
async function refreshTokens(refreshToken) {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  } catch {
    throw new AuthenticationError('Invalid or expired refresh token');
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      refreshTokenHash: true,
      profile: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  if (!user || !user.isActive || !user.refreshTokenHash) {
    throw new AuthenticationError('Invalid refresh token');
  }

  const tokenValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!tokenValid) {
    throw new AuthenticationError('Invalid refresh token');
  }

  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);
  const newRefreshHash = await bcrypt.hash(newRefreshToken, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash: newRefreshHash },
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}

/**
 * Logout — invalidate the refresh token.
 */
async function logout(userId) {
  await prisma.user.update({
    where: { id: userId },
    data: { refreshTokenHash: null },
  });
  logger.info({ userId }, 'User logged out');
}

/**
 * Verify email address via token.
 */
async function verifyEmail(token) {
  const user = await prisma.user.findUnique({
    where: { emailVerifyToken: token },
  });

  if (!user) {
    throw new BadRequestError('Invalid or expired verification token');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isEmailVerified: true, emailVerifyToken: null },
  });

  logger.info({ userId: user.id }, 'Email verified');
}

/**
 * Initiate a password reset — generate a token and "send" an email.
 */
async function forgotPassword(email) {
  const user = await prisma.user.findUnique({ where: { email } });

  // Always succeed — don't reveal whether the email exists.
  if (!user) {
    return { message: 'If an account exists with that email, a reset link has been sent.' };
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken, resetTokenExpiry },
  });

  const resetUrl = `${env.APP_URL}/reset-password?token=${resetToken}`;
  // In production: send resetUrl via email here.
  logger.info({ userId: user.id, resetUrl: env.isDevelopment ? resetUrl : '[hidden]' }, 'Password reset requested');

  return {
    message: 'If an account exists with that email, a reset link has been sent.',
    ...(env.isDevelopment && { resetUrl }),
  };
}

/**
 * Reset password using the token from the email.
 */
async function resetPassword(token, password) {
  const user = await prisma.user.findUnique({
    where: { resetToken: token },
    select: { id: true, resetTokenExpiry: true },
  });

  if (!user || !user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
    throw new BadRequestError('Invalid or expired password reset token');
  }

  const passwordHash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetToken: null,
      resetTokenExpiry: null,
      refreshTokenHash: null, // Invalidate all sessions
    },
  });

  logger.info({ userId: user.id }, 'Password reset');
}

/**
 * Change password for an authenticated user.
 */
async function changePassword(userId, currentPassword, newPassword) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true },
  });

  if (!user) throw new NotFoundError('User');

  const match = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!match) throw new AuthenticationError('Current password is incorrect');

  const passwordHash = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash, refreshTokenHash: null },
  });

  logger.info({ userId }, 'Password changed');
}

module.exports = {
  register,
  login,
  refreshTokens,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword,
  changePassword,
};
