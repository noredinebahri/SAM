const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const authService = require('./auth.service');
const googleAdsConfig = require('../../config/google-ads');

const initPassport = () => {
  passport.use(
    new GoogleStrategy(
      {
        clientID: googleAdsConfig.clientId,
        clientSecret: googleAdsConfig.clientSecret,
        callbackURL: googleAdsConfig.callbackUrl,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const result = await authService.googleLogin(profile, accessToken, refreshToken);
          done(null, { ...result.user, token: result.token });
        } catch (error) {
          done(error, null);
        }
      }
    )
  );

  passport.serializeUser((user, done) => done(null, user));
  passport.deserializeUser((user, done) => done(null, user));
};

module.exports = initPassport;
