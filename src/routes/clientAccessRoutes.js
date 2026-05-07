const express = require('express');
const { requireClientToken } = require('../middleware/apiClientAuth');
const analyticsController = require('../controllers/analyticsController');
const featuredController = require('../controllers/featuredController');

const router = express.Router();

// Client B: Analytics Dashboard access (scoped)
router.get('/analytics/dashboard', requireClientToken('read:analytics'), analyticsController.getDashboardData);
router.get('/analytics/qualifications', requireClientToken('read:analytics'), analyticsController.getQualifications);
router.get('/analytics/skills-gap', requireClientToken('read:analytics'), analyticsController.getSkillsGap);
router.get('/analytics/employment', requireClientToken('read:analytics'), analyticsController.getEmployment);
router.get('/analytics/export/:type', requireClientToken('read:analytics'), analyticsController.getExportData);

// Client A: AR App access (existing)
router.get('/featured/today', requireClientToken('featured:read'), featuredController.getTodaysFeatured);

// Read alumni profiles (for either client)
router.get('/alumni', requireClientToken('read:alumni'), async (req, res, next) => {
  try {
    const { query } = require('../config/database');
    const profiles = await query(
      `SELECT ap.first_name, ap.last_name, ap.biography, ap.linkedin_url, ap.profile_image_url,
              u.email, u.created_at AS member_since
       FROM alumni_profiles ap
       INNER JOIN users u ON u.id = ap.user_id
       ORDER BY ap.created_at DESC`
    );
    return res.json({ status: 'success', data: profiles });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
