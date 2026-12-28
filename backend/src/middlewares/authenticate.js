const jwt = require('jsonwebtoken');
const appConfig = require('../config/app');
const { AkunAdministrator } = require('../models');
const AppError = require('../utils/AppError');

function extractToken(req) {
  const cookieToken = req.cookies ? req.cookies[appConfig.cookie.name] : null;
  if (cookieToken) return cookieToken;

  const header = req.get('authorization');
  if (header && header.toLowerCase().startsWith('bearer ')) {
    return header.slice(7).trim();
  }

  return null;
}

async function authenticate(req, res, next) {
  try {
    const token = extractToken(req);

    if (!token) {
      throw new AppError('Silakan login terlebih dahulu.', 401);
    }

    let payload;
    try {
      payload = jwt.verify(token, appConfig.jwt.secret);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new AppError('Sesi Anda telah berakhir. Silakan login kembali.', 401);
      }
      throw new AppError('Token autentikasi tidak valid.', 401);
    }

    if (!payload || payload.role !== 'admin') {
      throw new AppError('Akses ditolak. Token bukan milik administrator.', 403);
    }

    const akun = await AkunAdministrator.findByPk(payload.sub, {
      attributes: ['id', 'nama', 'email', 'status'],
    });

    if (!akun) {
      throw new AppError('Akun administrator tidak ditemukan.', 401);
    }

    if (akun.status !== 'aktif') {
      throw new AppError('Akun administrator tidak aktif.', 403);
    }

    req.akun = akun;
    req.user = { id: akun.id, nama: akun.nama, email: akun.email };
    req.authToken = token;

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authenticate;
