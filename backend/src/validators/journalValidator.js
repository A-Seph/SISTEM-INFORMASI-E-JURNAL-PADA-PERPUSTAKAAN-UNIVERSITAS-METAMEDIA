const { body, query } = require('express-validator');

const MAX_YEAR = new Date().getFullYear() + 1;

const createJurnalRules = [
  body('judul')
    .exists({ checkFalsy: true })
    .withMessage('Judul wajib diisi.')
    .bail()
    .isString()
    .withMessage('Judul harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage('Judul harus 3-255 karakter.'),
  body('penulis')
    .exists({ checkFalsy: true })
    .withMessage('Penulis wajib diisi.')
    .bail()
    .isString()
    .withMessage('Penulis harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Penulis harus 2-200 karakter.'),
  body('abstrak')
    .exists({ checkFalsy: true })
    .withMessage('Abstrak wajib diisi.')
    .bail()
    .isString()
    .withMessage('Abstrak harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 20, max: 10000 })
    .withMessage('Abstrak harus 20-10000 karakter.'),
  body('tahun_terbit')
    .exists({ checkFalsy: true })
    .withMessage('Tahun terbit wajib diisi.')
    .bail()
    .isInt({ min: 1900, max: MAX_YEAR })
    .withMessage(`Tahun terbit harus antara 1900-${MAX_YEAR}.`)
    .toInt(),
  body('kata_kunci')
    .exists({ checkFalsy: true })
    .withMessage('Kata kunci wajib diisi.')
    .bail()
    .isString()
    .withMessage('Kata kunci harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('Kata kunci harus 2-255 karakter.'),
  body('kategori_id')
    .exists({ checkFalsy: true })
    .withMessage('Kategori wajib dipilih.')
    .bail()
    .isInt({ min: 1 })
    .withMessage('Kategori tidak valid.')
    .toInt(),
  body('penerbit')
    .exists({ checkFalsy: true })
    .withMessage('Penerbit wajib diisi.')
    .bail()
    .isString()
    .withMessage('Penerbit harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Penerbit harus 2-150 karakter.'),
  body('status_publikasi')
    .optional()
    .isIn(['published', 'draft'])
    .withMessage('Status publikasi harus published atau draft.'),
];

const updateJurnalRules = [
  body('judul')
    .optional()
    .isString()
    .withMessage('Judul harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage('Judul harus 3-255 karakter.'),
  body('penulis')
    .optional()
    .isString()
    .withMessage('Penulis harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Penulis harus 2-200 karakter.'),
  body('abstrak')
    .optional()
    .isString()
    .withMessage('Abstrak harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 20, max: 10000 })
    .withMessage('Abstrak harus 20-10000 karakter.'),
  body('tahun_terbit')
    .optional()
    .isInt({ min: 1900, max: MAX_YEAR })
    .withMessage(`Tahun terbit harus antara 1900-${MAX_YEAR}.`)
    .toInt(),
  body('kata_kunci')
    .optional()
    .isString()
    .withMessage('Kata kunci harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('Kata kunci harus 2-255 karakter.'),
  body('kategori_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Kategori tidak valid.')
    .toInt(),
  body('penerbit')
    .optional()
    .isString()
    .withMessage('Penerbit harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Penerbit harus 2-150 karakter.'),
  body('status_publikasi')
    .optional()
    .isIn(['published', 'draft'])
    .withMessage('Status publikasi harus published atau draft.'),
];

const searchRules = [
  query('q')
    .exists({ checkFalsy: true })
    .withMessage('Kata kunci pencarian wajib diisi.')
    .bail()
    .isString()
    .withMessage('Kata kunci harus berupa teks.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Kata kunci harus 2-100 karakter.'),
];

const documentUploadRules = [
  body('status_akses')
    .optional()
    .isIn(['diizinkan', 'dibatasi'])
    .withMessage('Status akses harus diizinkan atau dibatasi.'),
  body('mode')
    .optional()
    .isIn(['tambah', 'ganti'])
    .withMessage('Mode harus tambah atau ganti.'),
];

module.exports = {
  createJurnalRules,
  updateJurnalRules,
  searchRules,
  documentUploadRules,
};
