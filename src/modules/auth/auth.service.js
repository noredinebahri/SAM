const jwt = require('jsonwebtoken');
const User = require('../users/user.model');
const jwtConfig = require('../../config/jwt');
const { BadRequestException, UnauthorizedException, ConflictException } = require('../../common/exceptions');

class AuthService {
  async register({ firstName, lastName, email, password }) {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const user = await User.create({ firstName, lastName, email, password });
    const token = this.generateToken(user);
    return { user: user.toJSON(), token };
  }

  async login({ email, password }) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.password) {
      throw new UnauthorizedException('Please login with Google');
    }

    const isValid = await user.validatePassword(password);
    if (!isValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    await user.update({ lastLogin: new Date() });

    const token = this.generateToken(user);
    return { user: user.toJSON(), token };
  }

  async googleLogin(profile, accessToken, refreshToken) {
    let user = await User.findOne({ where: { googleId: profile.id } });

    if (!user) {
      user = await User.findOne({ where: { email: profile.emails[0].value } });

      if (user) {
        await user.update({
          googleId: profile.id,
          googleAccessToken: accessToken,
          googleRefreshToken: refreshToken,
          avatar: profile.photos?.[0]?.value || user.avatar,
        });
      } else {
        user = await User.create({
          googleId: profile.id,
          email: profile.emails[0].value,
          firstName: profile.name?.givenName || 'User',
          lastName: profile.name?.familyName || '',
          avatar: profile.photos?.[0]?.value,
          googleAccessToken: accessToken,
          googleRefreshToken: refreshToken,
        });
      }
    } else {
      await user.update({
        googleAccessToken: accessToken,
        googleRefreshToken: refreshToken,
        lastLogin: new Date(),
      });
    }

    const token = this.generateToken(user);
    return { user: user.toJSON(), token };
  }

  async getProfile(userId) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }
    return user.toJSON();
  }

  async updateProfile(userId, data) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const allowedFields = ['firstName', 'lastName', 'avatar'];
    const updates = {};
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updates[field] = data[field];
      }
    }

    await user.update(updates);
    return user.toJSON();
  }

  generateToken(user) {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn, algorithm: jwtConfig.algorithm }
    );
  }
}

module.exports = new AuthService();
