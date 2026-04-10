const { fail } = require('../lib/response');
const userModel = require('../models/userModel');

async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return fail(res, 401, 'Missing bearer token');
  }

  try {
    const session = await userModel.findSessionByToken(token);
    if (!session || session.is_revoked) {
      return fail(res, 401, 'Invalid or expired session token');
    }

    if (new Date(session.expires_at) < new Date()) {
      await userModel.revokeSession(token);
      return fail(res, 401, 'Session expired. Please login again.');
    }

    await userModel.touchSession(token);
    req.user = {
      userId: session.user_id,
      role: session.role,
      email: session.email,
      sessionToken: token
    };
    return next();
  } catch (error) {
    return fail(res, 401, 'Invalid or expired session token');
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return fail(res, 403, 'Forbidden');
    }
    return next();
  };
}

module.exports = {
  requireAuth,
  requireRole
};
