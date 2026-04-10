const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

module.exports = {
  port: Number(process.env.PORT || 3000),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'phantasmagoria'
  },
  sessionTtlHours: Number(process.env.SESSION_TTL_HOURS || 8),
  verificationTokenTtlHours: Number(process.env.VERIFICATION_TOKEN_TTL_HOURS || 24),
  passwordResetTokenTtlMinutes: Number(process.env.PASSWORD_RESET_TOKEN_TTL_MINUTES || 60),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  universityEmailDomain: process.env.UNIVERSITY_EMAIL_DOMAIN || 'eastminster.ac.uk',
  appBaseUrl: process.env.APP_BASE_URL || 'http://localhost:3000',
  uploadDir: process.env.UPLOAD_DIR || path.join(__dirname, '..', 'public', 'uploads')
};
