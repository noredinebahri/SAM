const jwt = require('jsonwebtoken');
const jwtConfig = require('../../config/jwt');
const { UnauthorizedException, ForbiddenException } = require('../exceptions');
const User = require('../../modules/users/user.model');

const authGuard = async (req, res, next) => {
  try {
    // Check JWT token from cookie or Authorization header
    let token = req.cookies?.token;

    if (!token && req.headers.authorization) {
      const parts = req.headers.authorization.split(' ');
      if (parts.length === 2 && parts[0] === 'Bearer') {
        token = parts[1];
      }
    }

    if (!token) {
      if (req.xhr || req.headers.accept?.includes('application/json')) {
        throw new UnauthorizedException('Authentication required');
      }
      return res.redirect('/auth/login');
    }

    const decoded = jwt.verify(token, jwtConfig.secret);
    const user = await User.findByPk(decoded.id);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    req.user = user;
    res.locals.user = user.toJSON();
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      res.clearCookie('token');
      if (req.xhr || req.headers.accept?.includes('application/json')) {
        return next(new UnauthorizedException('Invalid or expired token'));
      }
      return res.redirect('/auth/login');
    }
    next(error);
  }
};

const roleGuard = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedException());
    }
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenException('Insufficient permissions'));
    }
    next();
  };
};

const optionalAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.token;
    if (!token && req.headers.authorization) {
      const parts = req.headers.authorization.split(' ');
      if (parts.length === 2 && parts[0] === 'Bearer') {
        token = parts[1];
      }
    }

    if (token) {
      const decoded = jwt.verify(token, jwtConfig.secret);
      const user = await User.findByPk(decoded.id);
      if (user && user.isActive) {
        req.user = user;
        res.locals.user = user.toJSON();
      }
    }
  } catch (_err) {
    // Ignore token errors in optional auth
  }
  next();
};

module.exports = { authGuard, roleGuard, optionalAuth };
