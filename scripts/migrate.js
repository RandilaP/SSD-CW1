const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('../src/config/env');
const { pool } = require('../src/config/database');

async function ensureColumn(tableName, columnName, alterSql) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [env.db.database, tableName, columnName]
  );

  if (!Number(rows[0].count)) {
    await pool.query(alterSql);
  }
}

async function run() {
  const sqlPath = path.join(__dirname, '..', 'database', 'migrations', '001_init.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  try {
    const bootstrapConnection = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      multipleStatements: true
    });

    await bootstrapConnection.query(`CREATE DATABASE IF NOT EXISTS \`${env.db.database}\``);
    await bootstrapConnection.end();

    await pool.query(sql);

    // Run analytics migration
    const analyticsPath = path.join(__dirname, '..', 'database', 'migrations', '002_analytics.sql');
    if (fs.existsSync(analyticsPath)) {
      const analyticsSql = fs.readFileSync(analyticsPath, 'utf8');
      await pool.query(analyticsSql);
    }

    // Run profile enhancements migration
    await ensureColumn('employment_history', 'industry', "ALTER TABLE employment_history ADD COLUMN industry VARCHAR(100) NULL AFTER end_date");
    await ensureColumn('certifications', 'skills', "ALTER TABLE certifications ADD COLUMN skills VARCHAR(500) NULL AFTER completion_date");
    await ensureColumn('licences', 'skills', "ALTER TABLE licences ADD COLUMN skills VARCHAR(500) NULL AFTER completion_date");
    await ensureColumn('short_courses', 'skills', "ALTER TABLE short_courses ADD COLUMN skills VARCHAR(500) NULL AFTER completion_date");
    await ensureColumn('alumni_profiles', 'appearance_count', "ALTER TABLE alumni_profiles ADD COLUMN appearance_count INT NOT NULL DEFAULT 0 AFTER profile_image_url");
    await ensureColumn('alumni_profiles', 'location', "ALTER TABLE alumni_profiles ADD COLUMN location VARCHAR(100) NULL AFTER appearance_count");

    // Run geographical/curriculum migration
    const geoPath = path.join(__dirname, '..', 'database', 'migrations', '004_geographical_data.sql');
    if (fs.existsSync(geoPath)) {
      const geoSql = fs.readFileSync(geoPath, 'utf8');
      await pool.query(geoSql);
    }

    await ensureColumn('api_tokens', 'scope', "ALTER TABLE api_tokens ADD COLUMN scope VARCHAR(255) NOT NULL DEFAULT 'featured:read'");
    console.log('Migration completed');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  }
}

run();
