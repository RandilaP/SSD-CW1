const { query } = require('../config/database');

async function createUser({ email, passwordHash, role = 'alumnus' }) {
  const result = await query(
    `INSERT INTO users (email, password_hash, role, email_verified)
     VALUES (?, ?, ?, 0)`,
    [email, passwordHash, role]
  );
  return result.insertId;
}

async function findUserByEmail(email) {
  const rows = await query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
  return rows[0] || null;
}

async function findUserById(id) {
  const rows = await query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function setEmailVerified(userId) {
  await query('UPDATE users SET email_verified = 1, updated_at = NOW() WHERE id = ?', [userId]);
}

async function saveEmailVerificationToken(userId, token, expiresAt) {
  await query('DELETE FROM email_verification_tokens WHERE user_id = ?', [userId]);
  await query(
    `INSERT INTO email_verification_tokens (user_id, token, expires_at)
     VALUES (?, ?, ?)`,
    [userId, token, expiresAt]
  );
}

async function findEmailVerificationToken(token) {
  const rows = await query(
    `SELECT evt.*, u.email
     FROM email_verification_tokens evt
     INNER JOIN users u ON u.id = evt.user_id
     WHERE evt.token = ? LIMIT 1`,
    [token]
  );
  return rows[0] || null;
}

async function deleteEmailVerificationToken(token) {
  await query('DELETE FROM email_verification_tokens WHERE token = ?', [token]);
}

async function savePasswordResetToken(userId, token, expiresAt) {
  await query('DELETE FROM password_reset_tokens WHERE user_id = ?', [userId]);
  await query(
    `INSERT INTO password_reset_tokens (user_id, token, expires_at)
     VALUES (?, ?, ?)`,
    [userId, token, expiresAt]
  );
}

async function findPasswordResetToken(token) {
  const rows = await query('SELECT * FROM password_reset_tokens WHERE token = ? LIMIT 1', [token]);
  return rows[0] || null;
}

async function deletePasswordResetToken(token) {
  await query('DELETE FROM password_reset_tokens WHERE token = ?', [token]);
}

async function updatePassword(userId, passwordHash) {
  await query('UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?', [passwordHash, userId]);
}

async function logLogin(userId) {
  await query('INSERT INTO login_events (user_id, logged_in_at) VALUES (?, NOW())', [userId]);
  // Increment appearance_count on login as per user request to track "appearances/logins" in the directory
  await query('UPDATE alumni_profiles SET appearance_count = appearance_count + 1 WHERE user_id = ?', [userId]);
}

async function createSession(userId, token, expiresAt) {
  await query(
    `INSERT INTO sessions (user_id, session_token, expires_at, last_seen_at, is_revoked)
     VALUES (?, ?, ?, NOW(), 0)`,
    [userId, token, expiresAt]
  );
}

async function findSessionByToken(token) {
  const rows = await query(
    `SELECT s.user_id, s.expires_at, s.is_revoked, u.role, u.email
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.session_token = ? LIMIT 1`,
    [token]
  );
  return rows[0] || null;
}

async function touchSession(token) {
  await query('UPDATE sessions SET last_seen_at = NOW() WHERE session_token = ?', [token]);
}

async function revokeSession(token) {
  await query('UPDATE sessions SET is_revoked = 1 WHERE session_token = ?', [token]);
}

async function revokeAllUserSessions(userId) {
  await query('UPDATE sessions SET is_revoked = 1 WHERE user_id = ?', [userId]);
}

async function createEmailNotification({ userId, emailType, subject, body }) {
  await query(
    `INSERT INTO email_notifications (user_id, email_type, subject, body, delivery_status)
     VALUES (?, ?, ?, ?, 'PENDING')`,
    [userId, emailType, subject, body]
  );
}

async function listEmailNotifications({ status, limit }) {
  const safeLimit = Math.max(1, Math.min(200, Math.floor(Number(limit) || 50)));
  
  if (status) {
    return query(
      `SELECT en.*, u.email
       FROM email_notifications en
       INNER JOIN users u ON u.id = en.user_id
       WHERE en.delivery_status = ?
       ORDER BY en.id DESC
       LIMIT ${safeLimit}`,
      [status]
    );
  }

  return query(
    `SELECT en.*, u.email
     FROM email_notifications en
     INNER JOIN users u ON u.id = en.user_id
     ORDER BY en.id DESC
     LIMIT ${safeLimit}`,
    []
  );
}

async function updateEmailNotificationStatus(id, status) {
  const result = await query(
    'UPDATE email_notifications SET delivery_status = ? WHERE id = ?',
    [status, id]
  );
  return result.affectedRows > 0;
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  setEmailVerified,
  saveEmailVerificationToken,
  findEmailVerificationToken,
  deleteEmailVerificationToken,
  savePasswordResetToken,
  findPasswordResetToken,
  deletePasswordResetToken,
  updatePassword,
  logLogin,
  createSession,
  findSessionByToken,
  touchSession,
  revokeSession,
  revokeAllUserSessions,
  createEmailNotification,
  listEmailNotifications,
  updateEmailNotificationStatus
};
