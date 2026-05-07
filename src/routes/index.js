const express = require('express');
const authRoutes = require('./authRoutes');
const profileRoutes = require('./profileRoutes');
const bidRoutes = require('./bidRoutes');
const featuredRoutes = require('./featuredRoutes');
const clientRoutes = require('./clientRoutes');
const adminRoutes = require('./adminRoutes');
const clientAccessRoutes = require('./clientAccessRoutes');
const analyticsRoutes = require('./analyticsRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ message: 'API is running' });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/bids', bidRoutes);
router.use('/featured', featuredRoutes);
router.use('/clients', clientRoutes);
router.use('/admin', adminRoutes);
router.use('/client', clientAccessRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;
