const express = require('express');
const { requireClientToken } = require('../middleware/apiClientAuth');
const featuredController = require('../controllers/featuredController');

const router = express.Router();

router.use(requireClientToken('featured:read'));
router.get('/featured/today', featuredController.getTodaysFeatured);

module.exports = router;
