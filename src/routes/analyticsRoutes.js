const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

// Analytics routes - admin only
router.use(requireAuth, requireRole('admin'));

router.get('/dashboard', analyticsController.getDashboardData);
router.get('/qualifications', analyticsController.getQualifications);
router.get('/skills-gap', analyticsController.getSkillsGap);
router.get('/employment', analyticsController.getEmployment);
router.get('/alumni', analyticsController.getAlumniDirectory);
router.get('/featured-alumni', analyticsController.getFeaturedAlumniToday);
router.post('/run-scheduler', analyticsController.runScheduler);
router.get('/export/:type', analyticsController.getExportData);

module.exports = router;
