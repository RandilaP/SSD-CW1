const express = require('express');
const adminController = require('../controllers/adminController');
const statsController = require('../controllers/statsController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { requireBody, requireEmailField } = require('../middleware/validateRequest');
const bidService = require('../services/bidService');
const { ok } = require('../lib/response');

const router = express.Router();

router.use(requireAuth, requireRole('admin'));
router.post('/admins', requireBody(['email', 'password']), requireEmailField('email'), adminController.createAdmin);
router.get('/stats/usage', statsController.usageSummary);
router.get('/stats/logins', statsController.loginStats);
router.get('/notifications', statsController.listNotifications);
router.patch('/notifications/:id/status', statsController.updateNotificationStatus);

router.post('/jobs/select-winner', async (req, res, next) => {
  try {
    const data = await bidService.chooseDailyWinner();
    return ok(res, data, 'Winner job executed');
  } catch (error) {
    return next(error);
  }
});

router.post('/jobs/activate-featured', async (req, res, next) => {
  try {
    const data = await bidService.activateFeaturedProfiles();
    return ok(res, data, 'Activation job executed');
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
