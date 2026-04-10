const { ok } = require('../lib/response');
const statsModel = require('../models/statsModel');
const userModel = require('../models/userModel');

async function usageSummary(req, res, next) {
  try {
    const [byEndpoint, byClient] = await Promise.all([
      statsModel.getUsageSummary(),
      statsModel.getClientUsage()
    ]);

    return ok(res, { byEndpoint, byClient });
  } catch (error) {
    return next(error);
  }
}

async function loginStats(req, res, next) {
  try {
    const rows = await statsModel.getLoginStats();
    return ok(res, rows);
  } catch (error) {
    return next(error);
  }
}

async function listNotifications(req, res, next) {
  try {
    const status = req.query.status;
    const rawLimit = Number(req.query.limit || 50);
    const limit = Number.isInteger(rawLimit) && rawLimit > 0 && rawLimit <= 200 ? rawLimit : 50;

    if (status && !['PENDING', 'SENT', 'FAILED'].includes(status)) {
      throw Object.assign(new Error('status must be one of PENDING, SENT, FAILED'), { status: 400 });
    }

    const rows = await userModel.listEmailNotifications({ status, limit });
    return ok(res, rows);
  } catch (error) {
    return next(error);
  }
}

async function updateNotificationStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const status = String(req.body.status || '').toUpperCase();

    if (!Number.isInteger(id) || id <= 0) {
      throw Object.assign(new Error('id must be a positive integer'), { status: 400 });
    }

    if (!['PENDING', 'SENT', 'FAILED'].includes(status)) {
      throw Object.assign(new Error('status must be one of PENDING, SENT, FAILED'), { status: 400 });
    }

    const updated = await userModel.updateEmailNotificationStatus(id, status);
    if (!updated) {
      throw Object.assign(new Error('Notification not found'), { status: 404 });
    }

    return ok(res, { id, status }, 'Notification status updated');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  usageSummary,
  loginStats,
  listNotifications,
  updateNotificationStatus
};
