const { created } = require('../lib/response');
const adminService = require('../services/adminService');

async function createAdmin(req, res, next) {
  try {
    const result = await adminService.createAdmin(req.body);
    return created(res, result, 'Admin account created');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createAdmin
};