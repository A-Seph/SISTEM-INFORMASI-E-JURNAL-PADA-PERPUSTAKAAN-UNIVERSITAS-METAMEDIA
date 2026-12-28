const multer = require('multer');
const crypto = require('crypto');
const path = require('path');
const AppError = require('../utils/AppError');
const {
  tempDir,
  coversDir,
  maxFileSizeBytes,
  maxFileSizeMb,
  maxCoverSizeBytes,
  maxCoverSizeMb,
  allowedMime,
  allowedExtensions,
  ensureStorageDirs,
} = require('../config/storage');

ensureStorageDirs();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, tempDir),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase() || '.pdf';
    cb(null, `${Date.now()}-${crypto.randomUUID()}${extension}`);
  },
});

const coverStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, coversDir),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `cover-${Date.now()}-${crypto.randomUUID()}${extension}`);
  },
});

function fileFilter(req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();
  const pdfMimes = [...allowedMime, 'application/x-pdf'];

  if (!allowedExtensions.includes(extension) || !pdfMimes.includes(mime)) {
    return cb(
      new AppError(
        `Format berkas tidak didukung. Hanya ${allowedExtensions.join(', ').toUpperCase()} yang diizinkan.`,
        422
      )
    );
  }

  return cb(null, true);
}

const ALLOWED_IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp'];
const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

function coverFilter(req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();

  if (!ALLOWED_IMAGE_EXT.includes(extension) || !ALLOWED_IMAGE_MIME.includes(mime)) {
    return cb(
      new AppError('Format gambar cover harus JPG, JPEG, PNG, atau WEBP.', 422)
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

const coverUploader = multer({
  storage: coverStorage,
  fileFilter: coverFilter,
  limits: {
    fileSize: maxCoverSizeBytes,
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

const uploadCover = (req, res, next) => {
  coverUploader.single('cover')(req, res, (error) => {
    if (error) return next(error);
    if (!req.file) {
      return next(new AppError('Gambar cover wajib diunggah pada field "cover".', 422));
    }
    return next();
  });
};

module.exports = { uploadDokumen, uploadCover, maxFileSizeMb, maxCoverSizeMb };
