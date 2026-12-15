const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

function checkValidationResult(req, res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array().map((error) => ({
      field: error.path,
      message: error.msg,
    }));

    return next(new AppError('Data yang dikirim tidak valid.', 422, errors));
  }

  return next();
}

function validate(rules = []) {
  const chains = (Array.isArray(rules) ? rules : [rules]).flat();
  return [...chains, checkValidationResult];
}

module.exports = validate;
