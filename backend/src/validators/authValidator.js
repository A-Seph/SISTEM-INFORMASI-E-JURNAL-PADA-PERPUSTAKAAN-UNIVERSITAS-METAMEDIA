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

const registerMahasiswaRules = [
  body('nim')
    .exists({ checkFalsy: true }).withMessage('NIM wajib diisi.').bail()
    .isString().trim().isLength({ min: 5, max: 30 }).withMessage('NIM harus 5-30 karakter.'),
  body('nama')
    .exists({ checkFalsy: true }).withMessage('Nama lengkap wajib diisi.').bail()
    .isString().trim().isLength({ min: 2, max: 100 }).withMessage('Nama harus 2-100 karakter.'),
  body('prodi')
    .optional().isString().trim().isLength({ max: 100 }),
  body('angkatan')
    .optional().isInt({ min: 2000, max: 2100 }).withMessage('Angkatan tidak valid.'),
  body('password')
    .exists({ checkFalsy: true }).withMessage('Kata sandi wajib diisi.').bail()
    .isString().isLength({ min: 8, max: 128 }).withMessage('Kata sandi minimal 8 karakter.'),
];

const registerDosenRules = [
  body('nidn')
    .optional().isString().trim().isLength({ max: 30 }),
  body('username')
    .exists({ checkFalsy: true }).withMessage('Username wajib diisi.').bail()
    .isString().trim().isLength({ min: 3, max: 60 }).withMessage('Username harus 3-60 karakter.'),
  body('email')
    .exists({ checkFalsy: true }).withMessage('Email wajib diisi.').bail()
    .isString().trim().toLowerCase().isEmail().withMessage('Format email tidak valid.')
    .isLength({ max: 150 }),
  body('nama')
    .exists({ checkFalsy: true }).withMessage('Nama lengkap wajib diisi.').bail()
    .isString().trim().isLength({ min: 2, max: 100 }).withMessage('Nama harus 2-100 karakter.'),
  body('prodi')
    .optional().isString().trim().isLength({ max: 100 }),
  body('password')
    .exists({ checkFalsy: true }).withMessage('Kata sandi wajib diisi.').bail()
    .isString().isLength({ min: 8, max: 128 }).withMessage('Kata sandi minimal 8 karakter.'),
];

module.exports = {
  loginRules,
  loginMahasiswaRules,
  loginDosenRules,
  registerMahasiswaRules,
  registerDosenRules,
};
