const { Router } = require('express');
const authController = require('./auth.controller');
const { registerValidation, loginValidation } = require('./auth.validation');
const validationPipe = require('../../common/pipes/validation.pipe');
const { authGuard, optionalAuth } = require('../../common/guards/auth.guard');
const { authLimiter } = require('../../common/middleware/rate-limiter');
const passport = require('passport');

const router = Router();

// Pages
router.get('/login', optionalAuth, authController.loginPage);
router.get('/register', optionalAuth, authController.registerPage);

// Auth actions
router.post('/register', authLimiter, registerValidation, validationPipe, authController.register);
router.post('/login', authLimiter, loginValidation, validationPipe, authController.login);
router.get('/logout', authController.logout);

// Profile (protected)
router.get('/profile', authGuard, authController.profile);

// Google OAuth
router.get('/google', passport.authenticate('google', {
  scope: [
    'profile',
    'email',
    'https://www.googleapis.com/auth/adwords',
  ],
  accessType: 'offline',
  prompt: 'consent',
}));

router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/auth/login', session: false }),
  (req, res) => {
    res.cookie('token', req.user.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
    });
    res.redirect('/dashboard');
  }
);

module.exports = router;
