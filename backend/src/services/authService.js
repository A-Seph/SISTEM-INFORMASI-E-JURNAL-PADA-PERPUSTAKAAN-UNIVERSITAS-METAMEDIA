const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const appConfig = require('../config/app');
const { AkunAdministrator, Mahasiswa, Dosen } = require('../models');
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

function toSafeMahasiswa(mhs) {
  return {
    id: mhs.id,
    nim: mhs.nim,
    nama: mhs.nama,
    prodi: mhs.prodi,
    angkatan: mhs.angkatan,
    status: mhs.status,
    role: 'mahasiswa',
  };
}

function toSafeDosen(dsn) {
  return {
    id: dsn.id,
    nidn: dsn.nidn,
    username: dsn.username,
    email: dsn.email,
    nama: dsn.nama,
    prodi: dsn.prodi,
    status: dsn.status,
    role: 'dosen',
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
    { sub: akun.id, email: akun.email, role: 'admin' },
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

async function loginMahasiswa({ nim, password }) {
  const mhs = await Mahasiswa.findOne({
    where: { nim: String(nim).trim() },
  });

  if (!mhs) {
    throw new AppError('NIM atau kata sandi salah.', 401);
  }

  const passwordCocok = await bcrypt.compare(password, mhs.password_hash);
  if (!passwordCocok) {
    throw new AppError('NIM atau kata sandi salah.', 401);
  }

  if (mhs.status !== 'aktif') {
    throw new AppError('Akun mahasiswa tidak aktif. Hubungi bagian akademik.', 403);
  }

  const token = jwt.sign(
    { sub: mhs.id, role: 'mahasiswa', nim: mhs.nim },
    appConfig.jwt.secret,
    { expiresIn: appConfig.jwt.expiresIn }
  );

  return { token, user: toSafeMahasiswa(mhs) };
}

async function loginDosen({ identifier, password }) {
  const idLower = String(identifier).trim().toLowerCase();
  const dsn = await Dosen.findOne({
    where: {
      [Op.or]: [{ username: idLower }, { email: idLower }],
    },
  });

  if (!dsn) {
    throw new AppError('Username/email atau kata sandi salah.', 401);
  }

  const passwordCocok = await bcrypt.compare(password, dsn.password_hash);
  if (!passwordCocok) {
    throw new AppError('Username/email atau kata sandi salah.', 401);
  }

  if (dsn.status !== 'aktif') {
    throw new AppError('Akun dosen tidak aktif. Hubungi administrator perpustakaan.', 403);
  }

  const token = jwt.sign(
    { sub: dsn.id, role: 'dosen', username: dsn.username, email: dsn.email },
    appConfig.jwt.secret,
    { expiresIn: appConfig.jwt.expiresIn }
  );

  return { token, user: toSafeDosen(dsn) };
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

async function getUserProfile(id, role) {
  if (role === 'mahasiswa') {
    const mhs = await Mahasiswa.findByPk(id);
    if (!mhs || mhs.status !== 'aktif') {
      throw new AppError('Sesi mahasiswa tidak valid.', 401);
    }
    return toSafeMahasiswa(mhs);
  }

  if (role === 'dosen') {
    const dsn = await Dosen.findByPk(id);
    if (!dsn || dsn.status !== 'aktif') {
      throw new AppError('Sesi dosen tidak valid.', 401);
    }
    return toSafeDosen(dsn);
  }

  throw new AppError('Peran pengguna tidak valid.', 401);
}

module.exports = {
  login,
  loginMahasiswa,
  loginDosen,
  logout,
  getProfile,
  getUserProfile,
  toSafeAdmin,
};
