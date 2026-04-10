const { query } = require('../config/database');

async function getUsageSummary() {
  return query(
    `SELECT method, path, COUNT(*) AS hits, MIN(created_at) AS first_seen, MAX(created_at) AS last_seen
     FROM api_usage_logs
     GROUP BY method, path
     ORDER BY hits DESC`
  );
}

async function getClientUsage() {
  return query(
    `SELECT ac.name AS client_name, COUNT(aul.id) AS total_calls
     FROM api_clients ac
     LEFT JOIN api_usage_logs aul ON aul.client_id = ac.id
     GROUP BY ac.id
     ORDER BY total_calls DESC`
  );
}

async function getLoginStats() {
  return query(
    `SELECT DATE(logged_in_at) AS login_date, COUNT(*) AS login_count
     FROM login_events
     GROUP BY DATE(logged_in_at)
     ORDER BY login_date DESC`
  );
}

module.exports = {
  getUsageSummary,
  getClientUsage,
  getLoginStats
};
