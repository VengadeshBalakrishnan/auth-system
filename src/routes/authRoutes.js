const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/authController');

router.post('/signup', ctrl.signup);
router.post('/signin', ctrl.signin);
router.post('/refresh', ctrl.refreshToken);
router.post('/forgot', ctrl.forgotPassword);
router.post('/reset', ctrl.resetPassword);
router.post('/verify-otp', ctrl.verifyOtp);

module.exports = router;
