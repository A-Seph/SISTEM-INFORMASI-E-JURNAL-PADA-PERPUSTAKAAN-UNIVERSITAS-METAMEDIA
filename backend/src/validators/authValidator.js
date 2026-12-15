const { body } = require('express-validator');

const loginRules = [
  body('email')
    .exists({ checkFalsy: true })
    .withMessage('Email wajib diisi.')
    .bail()
    .isString()
    .withMessage('Email harus berupa teks.')
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Format email tidak valid.')
    .isLength({ max: 150 })
    .withMessage('Email maksimal 150 karakter.'),
  body('password')
    .exists({ checkFalsy: true })
    .withMessage('Password wajib diisi.')
    .bail()
    .isString()
    .withMessage('Password harus berupa teks.')
    .bail()
    .isLength({ min: 1, max: 128 })
    .withMessage('Password tidak valid.'),
];

module.exports = { loginRules };
