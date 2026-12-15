const multer = require('multer');
const crypto = require('crypto');
const path = require('path');
const AppError = require('../utils/AppError');
const {
  tempDir,
  maxFileSizeBytes,
  maxFileSizeMb,
  allowedMime,
  allowedExtensions,
} = require('../config/storage');
const { ensureStorageDirs } = require('../config/storage');

ensureStorageDirs();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, tempDir),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase() || '.pdf';
    cb(null, `${Date.now()}-${crypto.randomUUID()}${extension}`);
  },
});

function fileFilter(req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();

  if (!allowedMime.includes(mime) || !allowedExtensions.includes(extension)) {
    return cb(
      new AppError(
        `Format berkas tidak didukung. Hanya ${allowedExtensions.join(', ').toUpperCase()} yang diizinkan.`,
        422
      )
    );
  }

  return cb(null, true);
}

const uploader = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxFileSizeBytes,
    files: 1,
  },
});

const uploadDokumen = (req, res, next) => {
  uploader.single('dokumen')(req, res, (error) => {
    if (error) return next(error);
    if (!req.file) {
      return next(
        new AppError('Berkas dokumen wajib diunggah pada field "dokumen".', 422)
      );
    }
    return next();
  });
};

module.exports = { uploadDokumen, maxFileSizeMb };
