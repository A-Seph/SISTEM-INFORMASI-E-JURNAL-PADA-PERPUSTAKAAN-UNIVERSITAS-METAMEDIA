const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const appConfig = require('../config/app');
const { AkunAdministrator } = require('../models');
const AppError = require('../utils/AppError');
const { logActivity } = require('./activityService');

const SAFE_ATTRIBUTES = ['id', 'nama', 'email', 'status', 'created_at'];

function toSafeAdmin(akun) {
  return {
    id: akun.id,
    nama: akun.nama,
    email: akun.email,
    status: akun.status,
    created_at: akun.created_at,
  };
}

async function login({ email, password }) {
  const akun = await AkunAdministrator.findOne({
    where: { email: String(email).trim().toLowerCase() },
  });

  if (!akun) {
    throw new AppError('Email atau password salah.', 401);
  }

  const passwordCocok = await bcrypt.compare(password, akun.password_hash);
  if (!passwordCocok) {
    throw new AppError('Email atau password salah.', 401);
  }

  if (akun.status !== 'aktif') {
    throw new AppError('Akun administrator tidak aktif. Hubungi administrator lain.', 403);
  }

  const token = jwt.sign(
    { sub: akun.id, email: akun.email },
    appConfig.jwt.secret,
    { expiresIn: appConfig.jwt.expiresIn }
  );

  await logActivity({
    akunId: akun.id,
    tindakan: 'login',
    keterangan: `${akun.nama} masuk ke sistem.`,
  });

  return { token, akun: toSafeAdmin(akun) };
}

async function logout(akun) {
  if (akun) {
    await logActivity({
      akunId: akun.id,
      tindakan: 'logout',
      keterangan: `${akun.nama} keluar dari sistem.`,
    });
  }
}

async function getProfile(akunId) {
  const akun = await AkunAdministrator.findByPk(akunId, { attributes: SAFE_ATTRIBUTES });
  if (!akun) {
    throw new AppError('Akun administrator tidak ditemukan.', 404);
  }
  return akun;
}

module.exports = { login, logout, getProfile, toSafeAdmin };
