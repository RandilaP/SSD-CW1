const bcrypt = require('bcryptjs');

async function hashPassword(plainText) {
  return bcrypt.hash(plainText, 10);
}

async function comparePassword(plainText, hashed) {
  return bcrypt.compare(plainText, hashed);
}

module.exports = {
  hashPassword,
  comparePassword
};
