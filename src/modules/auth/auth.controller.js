const authService = require('./auth.service');
const { asyncHandler } = require('../../common/utils/helpers');

class AuthController {
  // GET /auth/login
  loginPage(req, res) {
    if (req.user) return res.redirect('/dashboard');
    res.render('auth/login', { title: 'Login', layout: 'main' });
  }

  // GET /auth/register
  registerPage(req, res) {
    if (req.user) return res.redirect('/dashboard');
    res.render('auth/register', { title: 'Register', layout: 'main' });
  }

  // POST /auth/register
  register = asyncHandler(async (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    const { user, token } = await authService.register({ firstName, lastName, email, password });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
    });

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.status(201).json({ success: true, data: { user, token } });
    }
    res.redirect('/dashboard');
  });

  // POST /auth/login
  login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const { user, token } = await authService.login({ email, password });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
    });

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ success: true, data: { user, token } });
    }
    res.redirect('/dashboard');
  });

  // GET /auth/logout
  logout(req, res) {
    res.clearCookie('token');
    req.session?.destroy?.();
    res.redirect('/auth/login');
  }

  // GET /auth/profile
  profile = asyncHandler(async (req, res) => {
    const user = await authService.getProfile(req.user.id);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json(user);
    }
    res.render('auth/profile', { title: 'Profile', user, layout: 'main' });
  });
}

module.exports = new AuthController();
