const express = require('express');
const { engine } = require('express-handlebars');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const passport = require('passport');

// Config
require('dotenv').config();
const appConfig = require('./config/app');

// Middleware
const { httpLogger } = require('./common/middleware/logger');
const errorHandler = require('./common/middleware/error-handler');
const { globalLimiter } = require('./common/middleware/rate-limiter');
const responseInterceptor = require('./common/interceptors/response.interceptor');
const { optionalAuth } = require('./common/guards/auth.guard');

// Passport
const initPassport = require('./modules/auth/auth.passport');

// Routes
const authRoutes = require('./modules/auth/auth.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const campaignRoutes = require('./modules/campaigns/campaign.routes');
const adGroupRoutes = require('./modules/ad-groups/ad-group.routes');
const adRoutes = require('./modules/ads/ad.routes');
const keywordRoutes = require('./modules/keywords/keyword.routes');
const googleAdsRoutes = require('./modules/google-ads/google-ads.routes');
const generatorRoutes = require('./modules/ai-generator/generator.routes');

const app = express();

// ==================
// View Engine Setup
// ==================
const hbs = engine({
  extname: '.hbs',
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views', 'layouts'),
  partialsDir: path.join(__dirname, 'views', 'partials'),
  helpers: {
    // Comparison helpers
    ifEquals: function (a, b, options) {
      return a === b ? options.fn(this) : options.inverse(this);
    },
    unlessEquals: function (a, b, options) {
      return a !== b ? options.fn(this) : options.inverse(this);
    },
    // Math helpers
    add: (a, b) => (a || 0) + (b || 0),
    subtract: (a, b) => (a || 0) - (b || 0),
    gt: (a, b) => a > b,
    lt: (a, b) => a < b,
    lte: (a, b) => a <= b,
    gte: (a, b) => a >= b,
    // String helpers
    strlen: (str) => (str ? str.length : 0),
    truncate: (str, len) => {
      if (!str) return '';
      return str.length > len ? str.substring(0, len) + '...' : str;
    },
    firstLetter: (str) => (str ? str.charAt(0).toUpperCase() : '?'),
    // Array helpers
    first: (arr) => (Array.isArray(arr) && arr.length > 0 ? arr[0] : ''),
    second: (arr) => (Array.isArray(arr) && arr.length > 1 ? arr[1] : ''),
    third: (arr) => (Array.isArray(arr) && arr.length > 2 ? arr[2] : ''),
    // JSON helper
    json: (obj) => JSON.stringify(obj),
    // Date helpers
    formatDate: (date) => {
      if (!date) return '';
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
      });
    },
  },
});

app.engine('.hbs', hbs);
app.set('view engine', '.hbs');
app.set('views', path.join(__dirname, 'views'));

// ==================
// Global Middleware
// ==================
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "cdn.jsdelivr.net"],
      styleSrc: ["'self'", "'unsafe-inline'", "cdn.jsdelivr.net", "fonts.googleapis.com"],
      fontSrc: ["'self'", "cdn.jsdelivr.net", "fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "*.googleusercontent.com", "lh3.googleusercontent.com"],
      connectSrc: ["'self'"],
    },
  },
}));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(httpLogger);
app.use(globalLimiter);
app.use(responseInterceptor);

// Static files
app.use(express.static(path.join(__dirname, '..', 'public')));

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'session_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));

// Passport
initPassport();
app.use(passport.initialize());
app.use(passport.session());

// Method override for PUT/DELETE from forms
app.use((req, res, next) => {
  if (req.query._method) {
    req.method = req.query._method.toUpperCase();
  }
  next();
});

// ==================
// Routes
// ==================

// Home redirect
app.get('/', optionalAuth, (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  res.redirect('/auth/login');
});

// Module routes
app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/campaigns', campaignRoutes);
app.use('/', adGroupRoutes);
app.use('/', adRoutes);
app.use('/', keywordRoutes);
app.use('/google-ads', googleAdsRoutes);
app.use('/generator', generatorRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page Not Found',
    statusCode: 404,
    message: 'The page you are looking for does not exist.',
    layout: 'main',
  });
});

// Error handler
app.use(errorHandler);

module.exports = app;
