const fs = require('fs');
const path = require('path');
const { pool } = require('../src/config/database');

async function run() {
  const sqlPath = path.join(__dirname, '..', 'database', 'seeds', '001_demo.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  try {
    await pool.query(sql);
    console.log('Seed completed');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
}

run();
