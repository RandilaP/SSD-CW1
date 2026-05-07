const express = require('express');
const bidController = require('../controllers/bidController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireBody, requirePositiveNumber, requireParamInt } = require('../middleware/validateRequest');

const router = express.Router();

router.use(requireAuth);
router.get('/monthly-info', bidController.getMonthlyInfo);
router.get('/active-bid', bidController.getActiveBid);
router.post('/', requireBody(['amount']), requirePositiveNumber('amount'), bidController.placeBid);
router.put('/:id/increase', requireParamInt('id'), requireBody(['amount']), requirePositiveNumber('amount'), bidController.increaseBid);
router.get('/:id/status', requireParamInt('id'), bidController.getBidStatus);

module.exports = router;
