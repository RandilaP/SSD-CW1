const { query } = require('../config/database');
const { fail } = require('../lib/response');

function requireClientToken(requiredScope = 'featured:read') {
  return async (req, res, next) => {
  const token = req.headers['x-api-token'];
  if (!token) {
    return fail(res, 401, 'Missing API client token');
  }

  const rows = await query(
    `SELECT at.id, at.client_id, at.is_revoked, at.scope, ac.name AS client_name
     FROM api_tokens at
     INNER JOIN api_clients ac ON ac.id = at.client_id
     WHERE at.token = ? LIMIT 1`,
    [token]
  );

  if (!rows.length || rows[0].is_revoked) {
    return fail(res, 401, 'Invalid or revoked API token');
  }

  const scopes = String(rows[0].scope || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  if (!scopes.includes(requiredScope)) {
    return fail(res, 403, 'API token does not have required scope');
  }

  req.client = {
    tokenId: rows[0].id,
    clientId: rows[0].client_id,
    clientName: rows[0].client_name,
    scopes
  };

  return next();
  };
}

module.exports = {
  requireClientToken
};
