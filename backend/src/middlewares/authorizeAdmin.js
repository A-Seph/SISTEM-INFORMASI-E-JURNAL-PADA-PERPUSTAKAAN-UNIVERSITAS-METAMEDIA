const AppError = require('../utils/AppError');

function authorizeAdmin(req, res, next) {
  if (!req.user || !req.user.id) {
    return next(new AppError('Silakan login terlebih dahulu.', 401));
  }

  if (req.akun && req.akun.status !== 'aktif') {
    return next(new AppError('Akun administrator tidak aktif.', 403));
  }

  return next();
}

module.exports = authorizeAdmin;
