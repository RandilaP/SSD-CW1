const { query } = require('../config/database');

async function getProfileByUserId(userId) {
  const rows = await query('SELECT * FROM alumni_profiles WHERE user_id = ? LIMIT 1', [userId]);
  return rows[0] || null;
}

async function upsertProfile(userId, payload) {
  const current = await getProfileByUserId(userId);
  if (!current) {
    const result = await query(
      `INSERT INTO alumni_profiles
        (user_id, first_name, last_name, biography, location, linkedin_url, profile_image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        payload.firstName || '',
        payload.lastName || '',
        payload.biography || null,
        payload.location || null,
        payload.linkedinUrl || null,
        payload.profileImageUrl || null
      ]
    );
    return result.insertId;
  }

  function pickValue(payloadKey, currentKey) {
    if (Object.prototype.hasOwnProperty.call(payload, payloadKey)) {
      return payload[payloadKey];
    }
    return current[currentKey];
  }

  await query(
    `UPDATE alumni_profiles
     SET first_name = ?, last_name = ?, biography = ?, location = ?, linkedin_url = ?, profile_image_url = ?, updated_at = NOW()
     WHERE user_id = ?`,
    [
      pickValue('firstName', 'first_name'),
      pickValue('lastName', 'last_name'),
      pickValue('biography', 'biography'),
      pickValue('location', 'location'),
      pickValue('linkedinUrl', 'linkedin_url'),
      pickValue('profileImageUrl', 'profile_image_url'),
      userId
    ]
  );

  return current.id;
}

async function addProfileItem(tableName, userId, payload) {
  const map = {
    degrees: ['title', 'source_url', 'completion_date'],
    certifications: ['title', 'source_url', 'completion_date', 'skills'],
    licences: ['title', 'source_url', 'completion_date', 'skills'],
    short_courses: ['title', 'source_url', 'completion_date', 'skills'],
    employment_history: ['company_name', 'role_title', 'start_date', 'end_date', 'industry']
  };

  const fields = map[tableName];
  if (!fields) {
    throw new Error('Invalid profile item table');
  }

  const values = fields.map((field) => payload[field] ?? null);
  const placeholders = fields.map(() => '?').join(', ');
  const sql = `INSERT INTO ${tableName} (user_id, ${fields.join(', ')}) VALUES (?, ${placeholders})`;
  const result = await query(sql, [userId, ...values]);
  return result.insertId;
}

async function listProfileItems(tableName, userId) {
  const allowed = ['degrees', 'certifications', 'licences', 'short_courses', 'employment_history'];
  if (!allowed.includes(tableName)) {
    throw new Error('Invalid profile item table');
  }

  return query(`SELECT * FROM ${tableName} WHERE user_id = ? ORDER BY id DESC`, [userId]);
}

async function updateProfileItem(tableName, userId, itemId, payload) {
  const map = {
    degrees: ['title', 'source_url', 'completion_date'],
    certifications: ['title', 'source_url', 'completion_date', 'skills'],
    licences: ['title', 'source_url', 'completion_date', 'skills'],
    short_courses: ['title', 'source_url', 'completion_date', 'skills'],
    employment_history: ['company_name', 'role_title', 'start_date', 'end_date', 'industry']
  };

  const fields = map[tableName];
  if (!fields) {
    throw new Error('Invalid profile item table');
  }

  const existingRows = await query(`SELECT * FROM ${tableName} WHERE id = ? AND user_id = ? LIMIT 1`, [itemId, userId]);
  if (!existingRows.length) {
    return false;
  }

  const existing = existingRows[0];
  const assignments = fields.map((field) => `${field} = ?`).join(', ');
  const values = fields.map((field) => payload[field] ?? existing[field]);

  await query(`UPDATE ${tableName} SET ${assignments} WHERE id = ? AND user_id = ?`, [...values, itemId, userId]);
  return true;
}

async function deleteProfileItem(tableName, userId, itemId) {
  const allowed = ['degrees', 'certifications', 'licences', 'short_courses', 'employment_history'];
  if (!allowed.includes(tableName)) {
    throw new Error('Invalid profile item table');
  }

  const result = await query(`DELETE FROM ${tableName} WHERE id = ? AND user_id = ?`, [itemId, userId]);
  return result.affectedRows > 0;
}

module.exports = {
  getProfileByUserId,
  upsertProfile,
  addProfileItem,
  listProfileItems,
  updateProfileItem,
  deleteProfileItem
};
