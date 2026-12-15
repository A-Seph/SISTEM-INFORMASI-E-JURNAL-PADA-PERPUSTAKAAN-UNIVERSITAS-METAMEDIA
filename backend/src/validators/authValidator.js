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

const loginMahasiswaRules = [
  body('nim')
    .exists({ checkFalsy: true })
    .withMessage('NIM wajib diisi.')
    .bail()
    .isString()
    .withMessage('NIM harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('NIM harus 3-30 karakter.'),
  body('password')
    .exists({ checkFalsy: true })
    .withMessage('Kata sandi wajib diisi.')
    .bail()
    .isString()
    .withMessage('Kata sandi harus berupa teks.')
    .bail()
    .isLength({ min: 1, max: 128 })
    .withMessage('Kata sandi tidak valid.'),
];

const loginDosenRules = [
  body('identifier')
    .exists({ checkFalsy: true })
    .withMessage('Username atau email wajib diisi.')
    .bail()
    .isString()
    .withMessage('Username atau email harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage('Username atau email harus 3-150 karakter.'),
  body('password')
    .exists({ checkFalsy: true })
    .withMessage('Kata sandi wajib diisi.')
    .bail()
    .isString()
    .withMessage('Kata sandi harus berupa teks.')
    .bail()
    .isLength({ min: 1, max: 128 })
    .withMessage('Kata sandi tidak valid.'),
];

module.exports = { loginRules, loginMahasiswaRules, loginDosenRules };
