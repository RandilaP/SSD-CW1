const express = require('express');
const featuredController = require('../controllers/featuredController');

const router = express.Router();

router.get('/today', featuredController.getTodaysFeatured);

module.exports = router;
