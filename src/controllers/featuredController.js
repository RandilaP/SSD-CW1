const { ok } = require('../lib/response');
const bidModel = require('../models/bidModel');

async function getTodaysFeatured(req, res, next) {
  try {
    const featured = await bidModel.getTodaysFeaturedAlumnus();
    return ok(res, featured, 'Today\'s featured alumnus');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTodaysFeatured
};
