const { ok, created } = require('../lib/response');
const bidModel = require('../models/bidModel');
const userModel = require('../models/userModel');

async function placeBid(req, res, next) {
  try {
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0) {
      throw Object.assign(new Error('amount must be a positive number'), { status: 400 });
    }

    const result = await bidModel.placeBid(req.user.userId, amount);
    const status = await bidModel.getBidStatus(req.user.userId, result.bidId);
    const monthly = await bidModel.getMonthlyWinInfo(req.user.userId);

    await userModel.createEmailNotification({
      userId: req.user.userId,
      emailType: 'BID_STATUS',
      subject: 'Your bid status has been updated',
      body: `Bid ${result.bidId} is currently ${status.status}.`
    });

    return created(res, { ...result, feedback: status.status, monthly }, 'Bid placed');
  } catch (error) {
    return next(error);
  }
}

async function increaseBid(req, res, next) {
  try {
    const bidId = Number(req.params.id);
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0) {
      throw Object.assign(new Error('amount must be a positive number'), { status: 400 });
    }

    await bidModel.increaseBid(req.user.userId, bidId, amount);
    const status = await bidModel.getBidStatus(req.user.userId, bidId);
    const monthly = await bidModel.getMonthlyWinInfo(req.user.userId);

    await userModel.createEmailNotification({
      userId: req.user.userId,
      emailType: 'BID_STATUS',
      subject: 'Your bid status has changed',
      body: `Bid ${bidId} is now ${status.status}.`
    });

    return ok(res, { bidId, feedback: status.status, monthly }, 'Bid increased');
  } catch (error) {
    return next(error);
  }
}

async function getBidStatus(req, res, next) {
  try {
    const bidId = Number(req.params.id);
    const status = await bidModel.getBidStatus(req.user.userId, bidId);
    if (!status) {
      throw Object.assign(new Error('Bid not found'), { status: 404 });
    }

    const monthly = await bidModel.getMonthlyWinInfo(req.user.userId);
    return ok(res, { ...status, monthly }, 'Blind bid status returned');
  } catch (error) {
    return next(error);
  }
}

async function getActiveBid(req, res, next) {
  try {
    const bid = await bidModel.getActiveBidForUser(req.user.userId);
    if (!bid) {
      return ok(res, null, 'No active bid found');
    }
    // Still use the blind status logic
    const status = await bidModel.getBidStatus(req.user.userId, bid.id);
    return ok(res, status);
  } catch (error) {
    return next(error);
  }
}

async function getMonthlyInfo(req, res, next) {
  try {
    const info = await bidModel.getMonthlyWinInfo(req.user.userId);
    return ok(res, info);
  } catch (error) {
    return next(error);
  }
}

async function getBiddingHistory(req, res, next) {
  try {
    const history = await bidModel.getMyBiddingHistory(req.user.userId);
    return ok(res, history);
  } catch (error) {
    return next(error);
  }
}

async function cancelBid(req, res, next) {
  try {
    const bidId = Number(req.params.id);
    await bidModel.cancelBid(req.user.userId, bidId);
    return ok(res, null, 'Bid cancelled successfully');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  placeBid,
  increaseBid,
  getBidStatus,
  getMonthlyInfo,
  getActiveBid,
  getBiddingHistory,
  cancelBid
};
