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
    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verified</title>
        <link rel="stylesheet" href="/css/styles.css">
      </head>
      <body style="display: flex; justify-content: center; align-items: center; min-height: 100vh; background-color: var(--background-color);">
        <div style="background: var(--surface-color); padding: 3rem; border-radius: var(--radius); text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid var(--surface-border);">
          <div style="color: var(--success-color); font-size: 4rem; margin-bottom: 1rem;">✓</div>
          <h1 style="margin-bottom: 1rem; color: var(--text-color);">Email Verified</h1>
          <p style="color: var(--text-secondary); margin-bottom: 2rem;">Your account has been successfully verified.</p>
          <a href="/login" class="btn btn-primary" style="text-decoration: none;">Proceed to Login</a>
        </div>
      </body>
      </html>
    `;
    res.send(html);
  } catch (error) {
    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verification Failed</title>
        <link rel="stylesheet" href="/css/styles.css">
      </head>
      <body style="display: flex; justify-content: center; align-items: center; min-height: 100vh; background-color: var(--background-color);">
        <div style="background: var(--surface-color); padding: 3rem; border-radius: var(--radius); text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid var(--surface-border);">
          <div style="color: var(--danger-color); font-size: 4rem; margin-bottom: 1rem;">✕</div>
          <h1 style="margin-bottom: 1rem; color: var(--text-color);">Verification Failed</h1>
          <p style="color: var(--text-secondary); margin-bottom: 2rem;">${error.message || 'Invalid or expired token.'}</p>
          <a href="/login" class="btn btn-primary" style="text-decoration: none;">Return to Login</a>
        </div>
      </body>
      </html>
    `;
    res.status(400).send(html);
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
