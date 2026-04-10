const express = require('express');
const profileController = require('../controllers/profileController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireBody, requireParamInt, requireParamEnum } = require('../middleware/validateRequest');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(requireAuth);
router.get('/me', profileController.getMyProfile);
router.put('/me', requireBody(['firstName', 'lastName']), profileController.upsertMyProfile);
router.post('/me/image', upload.single('image'), profileController.uploadProfileImage);
router.delete('/me/image', profileController.deleteProfileImage);
router.post('/me/degrees', requireBody(['title', 'source_url', 'completion_date']), profileController.addDegree);
router.post('/me/certifications', requireBody(['title', 'source_url', 'completion_date']), profileController.addCertification);
router.post('/me/licences', requireBody(['title', 'source_url', 'completion_date']), profileController.addLicence);
router.post('/me/short-courses', requireBody(['title', 'source_url', 'completion_date']), profileController.addShortCourse);
router.post('/me/employment', requireBody(['company_name', 'start_date']), profileController.addEmployment);
router.put(
	'/me/:section/:itemId',
	requireParamEnum('section', ['degrees', 'certifications', 'licences', 'short-courses', 'employment']),
	requireParamInt('itemId'),
	profileController.editProfileItem
);
router.delete(
	'/me/:section/:itemId',
	requireParamEnum('section', ['degrees', 'certifications', 'licences', 'short-courses', 'employment']),
	requireParamInt('itemId'),
	profileController.deleteProfileItem
);

module.exports = router;
