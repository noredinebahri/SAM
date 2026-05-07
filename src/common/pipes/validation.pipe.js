const { validationResult } = require('express-validator');
const { BadRequestException } = require('../exceptions');

const validationPipe = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    return next(new BadRequestException('Validation failed', messages));
  }
  next();
};

module.exports = validationPipe;
