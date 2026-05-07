const env = require('../config/env');
const userModel = require('../models/userModel');
const { hashPassword, comparePassword } = require('../lib/password');
const { randomToken } = require('../lib/tokens');
const { sanitizeText, isValidEmail, isStrongPassword } = require('../lib/validators');

function isUniversityEmail(email) {
  return email.toLowerCase().endsWith(`@${env.universityEmailDomain}`);
}

async function register({ email, password, role }) {
  const normalizedEmail = sanitizeText(email).toLowerCase();
  const validRole = (role === 'admin') ? 'admin' : 'alumnus';

  if (!isValidEmail(normalizedEmail)) {
    throw Object.assign(new Error('Email format is invalid'), { status: 400 });
  }

  if (!isUniversityEmail(normalizedEmail)) {
    throw Object.assign(new Error(`Email must use @${env.universityEmailDomain}`), { status: 400 });
  }

  if (!isStrongPassword(password)) {
    throw Object.assign(
      new Error('Password must be 10+ chars and include uppercase, lowercase, number, and special character'),
      { status: 400 }
    );
  }

  const existing = await userModel.findUserByEmail(normalizedEmail);
  if (existing) {
    throw Object.assign(new Error('Email already registered'), { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const userId = await userModel.createUser({ email: normalizedEmail, passwordHash, role: validRole });

  const token = randomToken();
  const expiresAt = new Date(Date.now() + env.verificationTokenTtlHours * 60 * 60 * 1000);
  await userModel.saveEmailVerificationToken(userId, token, expiresAt);
  const verifyUrl = `${env.appBaseUrl}/api/auth/verify-email?token=${token}`;
  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #0d6efd; text-align: center;">Welcome to Alumni Connect!</h2>
      <p style="color: #333; font-size: 16px;">Thank you for registering. Please verify your email address to activate your account and gain access to the platform.</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verifyUrl}" style="background-color: #0d6efd; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Verify My Email</a>
      </div>
      <p style="color: #666; font-size: 14px;">If the button above does not work, copy and paste the following link into your browser:</p>
      <p style="word-break: break-all; color: #0d6efd; font-size: 14px;">${verifyUrl}</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="color: #999; font-size: 12px; text-align: center;">If you did not create this account, you can safely ignore this email.</p>
    </div>
  `;

  await userModel.createEmailNotification({
    userId,
    emailType: 'VERIFY_EMAIL',
    subject: 'Verify your email for Alumni Connect',
    body: htmlBody
  });

  return {
    userId,
    role: validRole,
    verificationToken: token,
    verifyUrl: `${env.appBaseUrl}/api/auth/verify-email?token=${token}`
  };
}

async function verifyEmail(token) {
  if (!token) {
    throw Object.assign(new Error('Verification token is required'), { status: 400 });
  }

  const record = await userModel.findEmailVerificationToken(token);
  if (!record) {
    throw Object.assign(new Error('Invalid verification token'), { status: 400 });
  }

  if (new Date(record.expires_at) < new Date()) {
    throw Object.assign(new Error('Verification token expired'), { status: 400 });
  }

  await userModel.setEmailVerified(record.user_id);
  await userModel.deleteEmailVerificationToken(token);
}

async function login({ email, password }) {
  const normalizedEmail = sanitizeText(email).toLowerCase();
  const user = await userModel.findUserByEmail(normalizedEmail);
  if (!user) {
    throw Object.assign(new Error('Invalid email or password'), { status: 401 });
  }

  const match = await comparePassword(password, user.password_hash);
  if (!match) {
    throw Object.assign(new Error('Invalid email or password'), { status: 401 });
  }

  if (!user.email_verified) {
    throw Object.assign(new Error('Please verify email before login'), { status: 403 });
  }

  await userModel.logLogin(user.id);
  const token = randomToken();
  const expiresAt = new Date(Date.now() + env.sessionTtlHours * 60 * 60 * 1000);
  await userModel.createSession(user.id, token, expiresAt);
  return { token, expiresAt, role: user.role };
}

async function forgotPassword({ email }) {
  const normalizedEmail = sanitizeText(email).toLowerCase();
  if (!isValidEmail(normalizedEmail)) {
    return { resetToken: null };
  }

  const user = await userModel.findUserByEmail(normalizedEmail);
  if (!user) {
    return { resetToken: null };
  }

  const token = randomToken();
  const expiresAt = new Date(Date.now() + env.passwordResetTokenTtlMinutes * 60 * 1000);
  await userModel.savePasswordResetToken(user.id, token, expiresAt);
  await userModel.createEmailNotification({
    userId: user.id,
    emailType: 'PASSWORD_RESET',
    subject: 'Reset your password',
    body: `Use reset token: ${token}`
  });

  return {
    resetToken: token,
    resetUrl: `${env.appBaseUrl}/api/auth/reset-password`
  };
}

async function resetPassword({ token, newPassword }) {
  if (!token) {
    throw Object.assign(new Error('Reset token is required'), { status: 400 });
  }

  if (!isStrongPassword(newPassword)) {
    throw Object.assign(
      new Error('Password must be 10+ chars and include uppercase, lowercase, number, and special character'),
      { status: 400 }
    );
  }

  const reset = await userModel.findPasswordResetToken(token);
  if (!reset) {
    throw Object.assign(new Error('Invalid reset token'), { status: 400 });
  }

  if (new Date(reset.expires_at) < new Date()) {
    throw Object.assign(new Error('Reset token expired'), { status: 400 });
  }

  const passwordHash = await hashPassword(newPassword);
  await userModel.updatePassword(reset.user_id, passwordHash);
  await userModel.revokeAllUserSessions(reset.user_id);
  await userModel.deletePasswordResetToken(token);
}

async function logout(sessionToken) {
  if (!sessionToken) {
    return;
  }
  await userModel.revokeSession(sessionToken);
}

module.exports = {
  register,
  verifyEmail,
  login,
  logout,
  forgotPassword,
  resetPassword
};
