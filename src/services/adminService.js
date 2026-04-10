const env = require('../config/env');
const userModel = require('../models/userModel');
const { hashPassword } = require('../lib/password');
const { sanitizeText, isValidEmail, isStrongPassword } = require('../lib/validators');

function isUniversityEmail(email) {
  return email.toLowerCase().endsWith(`@${env.universityEmailDomain}`);
}

async function createAdmin({ email, password }) {
  const normalizedEmail = sanitizeText(email).toLowerCase();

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
  const userId = await userModel.createUser({ email: normalizedEmail, passwordHash, role: 'admin' });
  await userModel.setEmailVerified(userId);

  return { userId, email: normalizedEmail, role: 'admin' };
}

module.exports = {
  createAdmin
};