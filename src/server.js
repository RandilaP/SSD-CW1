const app = require('./app');
const env = require('./config/env');
const { pool } = require('./config/database');
const { startScheduler } = require('./jobs/winnerScheduler');

async function start() {
  try {
    await pool.query('SELECT 1');
    app.listen(env.port, () => {
      console.log(`Server started on port ${env.port}`);
      startScheduler();
    });
  } catch (error) {
    console.error('Startup failed:', error.message);
    process.exit(1);
  }
}

start();
