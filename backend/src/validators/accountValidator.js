const { body } = require('express-validator');

const passwordRule = (optional) => {
  const chain = optional
    ? body('password').optional()
    : body('password').exists({ checkFalsy: true }).withMessage('Password wajib diisi.');

  return chain
    .bail()
    .isString()
    .withMessage('Password harus berupa teks.')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password harus 8-72 karakter.')
    .matches(/[A-Za-z]/)
    .withMessage('Password harus mengandung huruf.')
    .matches(/\d/)
    .withMessage('Password harus mengandung angka.');
};

const createAkunRules = [
  body('nama')
    .exists({ checkFalsy: true })
    .withMessage('Nama wajib diisi.')
    .bail()
    .isString()
    .withMessage('Nama harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nama harus 2-100 karakter.'),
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
  passwordRule(false),
  body('status')
    .optional()
    .isIn(['aktif', 'nonaktif'])
    .withMessage('Status harus aktif atau nonaktif.'),
];

const updateAkunRules = [
  body('nama')
    .optional()
    .isString()
    .withMessage('Nama harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nama harus 2-100 karakter.'),
  body('email')
    .optional()
    .isString()
    .withMessage('Email harus berupa teks.')
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Format email tidak valid.')
    .isLength({ max: 150 })
    .withMessage('Email maksimal 150 karakter.'),
  passwordRule(true),
  body('status')
    .optional()
    .isIn(['aktif', 'nonaktif'])
    .withMessage('Status harus aktif atau nonaktif.'),
];

const statusAkunRules = [
  body('status')
    .exists({ checkFalsy: true })
    .withMessage('Status wajib diisi.')
    .bail()
    .isIn(['aktif', 'nonaktif'])
    .withMessage('Status harus aktif atau nonaktif.'),
];

module.exports = { createAkunRules, updateAkunRules, statusAkunRules };
