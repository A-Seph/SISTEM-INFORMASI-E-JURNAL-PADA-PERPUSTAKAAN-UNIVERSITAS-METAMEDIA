const multer = require('multer');
const {
  ValidationError,
  UniqueConstraintError,
  ForeignKeyConstraintError,
  DatabaseError,
} = require('sequelize');
const AppError = require('../utils/AppError');
const appConfig = require('../config/app');
const { maxFileSizeMb, maxCoverSizeMb } = require('../config/storage');

function buildErrorBody(message, errors = null) {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return body;
}

// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  if (req.file && req.file.path) {
    const fs = require('fs');
    fs.promises.unlink(req.file.path).catch(() => {});
  }

  if (error instanceof multer.MulterError) {
    const isCover = error.field === 'cover' || String(req.originalUrl || '').includes('/cover');
    const limitMb = isCover ? maxCoverSizeMb : maxFileSizeMb;
    const expectedField = isCover ? 'cover' : 'dokumen';
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res
        .status(422)
        .json(buildErrorBody(`Ukuran berkas melebihi batas maksimal ${limitMb} MB.`));
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res
        .status(422)
        .json(buildErrorBody(`Field berkas tidak dikenali. Gunakan field "${expectedField}".`));
    }
    return res.status(400).json(buildErrorBody(`Gagal mengunggah berkas: ${error.message}`));
  }

  if (error instanceof UniqueConstraintError) {
    const fields = Object.keys(error.fields || {});
    return res.status(409).json(
      buildErrorBody('Data sudah digunakan. Gunakan nilai lain.', fields.length ? fields : null)
    );
  }

  if (error instanceof ForeignKeyConstraintError) {
    return res
      .status(409)
      .json(buildErrorBody('Operasi ditolak karena data masih berelasi dengan data lain.'));
  }

  if (error instanceof ValidationError) {
    const errors = (error.errors || []).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return res.status(422).json(buildErrorBody('Data yang dikirim tidak valid.', errors));
  }

  if (error instanceof DatabaseError) {
    console.error('[DATABASE ERROR]', error.message);
    return res
      .status(500)
      .json(buildErrorBody('Terjadi kesalahan pada database. Silakan hubungi administrator.'));
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json(buildErrorBody('Format JSON pada body request tidak valid.'));
  }

  if (error instanceof AppError) {
    return res
      .status(error.statusCode)
      .json(buildErrorBody(error.message, error.errors));
  }

  console.error('[UNHANDLED ERROR]', error);

  return res
    .status(500)
    .json(
      buildErrorBody(
        appConfig.isProduction
          ? 'Terjadi kesalahan pada server.'
          : `Terjadi kesalahan pada server: ${error.message}`
      )
    );
}

module.exports = errorHandler;
