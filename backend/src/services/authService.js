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

async function registerMahasiswa({ nim, nama, prodi, angkatan, password }) {
  const nimTrim = String(nim).trim();
  const existing = await Mahasiswa.findOne({ where: { nim: nimTrim }, attributes: ['id'] });
  if (existing) {
    throw new AppError('NIM sudah terdaftar.', 409);
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 10);
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const mhs = await Mahasiswa.create({
    nim: nimTrim,
    nama: String(nama).trim(),
    prodi: prodi ? String(prodi).trim() : 'Sistem Informasi',
    angkatan: angkatan ? Number(angkatan) : null,
    password_hash: passwordHash,
    status: 'aktif',
  });

  const token = jwt.sign(
    { sub: mhs.id, role: 'mahasiswa', nim: mhs.nim },
    appConfig.jwt.secret,
    { expiresIn: appConfig.jwt.expiresIn }
  );

  return { token, user: toSafeMahasiswa(mhs) };
}

async function registerDosen({ nidn, username, email, nama, prodi, password }) {
  const usernameLower = String(username).trim().toLowerCase();
  const emailLower = String(email).trim().toLowerCase();

  const existing = await Dosen.findOne({
    where: { [Op.or]: [{ username: usernameLower }, { email: emailLower }] },
    attributes: ['id'],
  });
  if (existing) {
    throw new AppError('Username atau email sudah terdaftar.', 409);
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 10);
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const dsn = await Dosen.create({
    nidn: nidn ? String(nidn).trim() : null,
    username: usernameLower,
    email: emailLower,
    nama: String(nama).trim(),
    prodi: prodi ? String(prodi).trim() : 'Teknik Informatika',
    password_hash: passwordHash,
    status: 'aktif',
  });

  const token = jwt.sign(
    { sub: dsn.id, role: 'dosen', username: dsn.username, email: dsn.email },
    appConfig.jwt.secret,
    { expiresIn: appConfig.jwt.expiresIn }
  );

  return { token, user: toSafeDosen(dsn) };
}

async function loginOrRegisterGoogle({ email, nama, role = 'mahasiswa' }) {
  const emailLower = String(email || '').trim().toLowerCase();
  if (!emailLower) {
    throw new AppError('Email Google wajib diisi.', 422);
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 10);
  const randomPass = `google-oauth-${Date.now()}-${Math.random().toString(36).slice(2)}`;

  if (role === 'mahasiswa') {
    const cleanPrefix = emailLower.split('@')[0].replace(/[^a-z0-9]/g, '').slice(0, 12) || 'user';
    const googleNim = `G-${cleanPrefix}`;
    let mhs = await Mahasiswa.findOne({ where: { nim: googleNim } });

    if (!mhs) {
      const passwordHash = await bcrypt.hash(randomPass, saltRounds);
      mhs = await Mahasiswa.create({
        nim: googleNim,
        nama: String(nama || cleanPrefix).trim().slice(0, 100),
        prodi: 'Umum',
        angkatan: new Date().getFullYear(),
        password_hash: passwordHash,
        status: 'aktif',
      });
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

  let dsn = await Dosen.findOne({ where: { email: emailLower } });

  if (!dsn) {
    const baseUsername = emailLower.split('@')[0].replace(/[^a-z0-9._-]/g, '') || 'user';
    let username = baseUsername.slice(0, 50);
    const existsUsername = await Dosen.findOne({ where: { username }, attributes: ['id'] });
    if (existsUsername) {
      username = `${baseUsername.slice(0, 42)}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const passwordHash = await bcrypt.hash(randomPass, saltRounds);

    dsn = await Dosen.create({
      nidn: null,
      username,
      email: emailLower,
      nama: String(nama || baseUsername).trim().slice(0, 100),
      prodi: 'Umum',
      password_hash: passwordHash,
      status: 'aktif',
    });
  }

  if (dsn.status !== 'aktif') {
    throw new AppError('Akun tidak aktif. Hubungi administrator perpustakaan.', 403);
  }

  const token = jwt.sign(
    { sub: dsn.id, role: 'dosen', username: dsn.username, email: dsn.email },
    appConfig.jwt.secret,
    { expiresIn: appConfig.jwt.expiresIn }
  );

  return { token, user: toSafeDosen(dsn) };
}

module.exports = {
  login,
  loginMahasiswa,
  loginDosen,
  registerMahasiswa,
  registerDosen,
  loginOrRegisterGoogle,
  logout,
  getProfile,
  getUserProfile,
  toSafeAdmin,
};
