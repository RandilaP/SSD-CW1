const { query } = require('../config/database');

async function usageLogger(req, res, next) {
  const start = Date.now();

  res.on('finish', async () => {
    try {
      await query(
        `INSERT INTO api_usage_logs
          (client_id, user_id, method, path, status_code, response_time_ms, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [
          req.client?.clientId ?? null,
          req.user?.userId ?? null,
          req.method,
          req.originalUrl || req.url || '',
          res.statusCode,
          Date.now() - start
        ]
      );
    } catch (error) {
      console.error('Usage logging failed:', error.message);
    }
  });

  return next();
}

module.exports = {
  usageLogger
};
