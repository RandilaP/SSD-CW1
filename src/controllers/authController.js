const authService = require('../services/authService');
const { ok, created } = require('../lib/response');

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    return created(res, result, 'Registered. Verify your email to continue.');
  } catch (error) {
    return next(error);
  }
}

async function verifyEmail(req, res, next) {
  try {
    await authService.verifyEmail(req.query.token);
    return ok(res, null, 'Email verified successfully');
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    return ok(res, result, 'Login successful');
  } catch (error) {
    return next(error);
  }
}

async function logout(req, res, next) {
  try {
    await authService.logout(req.user ? req.user.sessionToken : null);
    return ok(res, null, 'Logout successful');
  } catch (error) {
    return next(error);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const result = await authService.forgotPassword(req.body);
    return ok(res, result, 'If email exists, reset token has been generated');
  } catch (error) {
    return next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    await authService.resetPassword(req.body);
    return ok(res, null, 'Password reset successful');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  verifyEmail,
  login,
  logout,
  forgotPassword,
  resetPassword
};
