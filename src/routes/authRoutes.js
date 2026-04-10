const express = require('express');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');
const {
	requireBody,
	requireEmailField,
	requireQueryField
} = require('../middleware/validateRequest');

const router = express.Router();

router.post('/register', requireBody(['email', 'password']), requireEmailField('email'), authController.register);
router.get('/verify-email', requireQueryField('token'), authController.verifyEmail);
router.post('/login', requireBody(['email', 'password']), requireEmailField('email'), authController.login);
router.post('/logout', requireAuth, authController.logout);
router.post('/forgot-password', requireBody(['email']), requireEmailField('email'), authController.forgotPassword);
router.post('/reset-password', requireBody(['token', 'newPassword']), authController.resetPassword);

module.exports = router;
