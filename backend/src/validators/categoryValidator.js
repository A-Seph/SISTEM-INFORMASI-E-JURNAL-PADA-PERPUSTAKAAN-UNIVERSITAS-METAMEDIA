const { body } = require('express-validator');

const createKategoriRules = [
  body('nama_kategori')
    .exists({ checkFalsy: true })
    .withMessage('Nama kategori wajib diisi.')
    .bail()
    .isString()
    .withMessage('Nama kategori harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nama kategori harus 2-100 karakter.'),
  body('deskripsi')
    .optional({ nullable: true })
    .isString()
    .withMessage('Deskripsi harus berupa teks.')
    .bail()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Deskripsi maksimal 2000 karakter.'),
];

const updateKategoriRules = [
  body('nama_kategori')
    .optional()
    .isString()
    .withMessage('Nama kategori harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nama kategori harus 2-100 karakter.'),
  body('deskripsi')
    .optional({ nullable: true })
    .isString()
    .withMessage('Deskripsi harus berupa teks.')
    .bail()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Deskripsi maksimal 2000 karakter.'),
];

module.exports = { createKategoriRules, updateKategoriRules };
