const { query } = require('../config/database');

async function createClient(name) {
  const result = await query('INSERT INTO api_clients (name, is_active, created_at) VALUES (?, 1, NOW())', [name]);
  return result.insertId;
}

async function createToken(clientId, token, label, scope) {
  const result = await query(
    `INSERT INTO api_tokens (client_id, token, label, scope, is_revoked, created_at)
     VALUES (?, ?, ?, ?, 0, NOW())`,
    [clientId, token, label || null, scope || 'featured:read']
  );
  return result.insertId;
}

async function revokeToken(tokenId) {
  await query('UPDATE api_tokens SET is_revoked = 1, revoked_at = NOW() WHERE id = ?', [tokenId]);
}

async function listClients() {
  return query('SELECT * FROM api_clients ORDER BY id DESC');
}

module.exports = {
  createClient,
  createToken,
  revokeToken,
  listClients
};
