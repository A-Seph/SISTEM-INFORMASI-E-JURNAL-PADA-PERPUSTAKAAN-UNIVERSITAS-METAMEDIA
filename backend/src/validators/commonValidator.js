const { param, query } = require('express-validator');

const idParam = param('id').isInt({ min: 1 }).withMessage('ID tidak valid.').toInt();

const dokumenIdParam = param('docId')
  .isInt({ min: 1 })
  .withMessage('ID dokumen tidak valid.')
  .toInt();

const paginationRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page minimal 1.').toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit harus antara 1-100.')
    .toInt(),
];

const tahunRules = query('tahun')
  .optional()
  .isInt({ min: 1900, max: 2100 })
  .withMessage('Tahun harus berupa angka 1900-2100.')
  .toInt();

const kategoriFilterRule = query('kategori')
  .optional()
  .isString()
  .trim()
  .isLength({ min: 1, max: 100 })
  .withMessage('Kategori tidak valid.');

const statusJurnalRule = query('status')
  .optional()
  .isIn(['published', 'draft'])
  .withMessage('Status harus published atau draft.');

const qRule = query('q')
  .optional()
  .isString()
  .trim()
  .isLength({ min: 1, max: 100 })
  .withMessage('Kata kunci maksimal 100 karakter.');

module.exports = {
  idParam,
  dokumenIdParam,
  paginationRules,
  tahunRules,
  kategoriFilterRule,
  statusJurnalRule,
  qRule,
};
