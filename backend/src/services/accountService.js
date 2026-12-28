const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { AkunAdministrator } = require('../models');
const AppError = require('../utils/AppError');
const { getPagination, buildMeta } = require('../utils/pagination');
const { logActivity } = require('./activityService');

const SAFE_ATTRIBUTES = ['id', 'nama', 'email', 'status', 'created_at'];
const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

function escapeLike(value) {
  return String(value).replace(/[\\%_]/g, (char) => `\\${char}`);
}

async function ensureEmailUnik(email, excludeId = null) {
  const where = { email: String(email).trim().toLowerCase() };
  if (excludeId) where.id = { [Op.ne]: excludeId };

  const existing = await AkunAdministrator.findOne({ where, attributes: ['id'] });
  if (existing) {
    throw new AppError('Data yang dikirim tidak valid.', 422, [
      { field: 'email', message: 'Email sudah digunakan oleh akun lain.' },
    ]);
  }
}

async function list(query = {}) {
  const { page, limit, offset } = getPagination(query);

  const where = {};

  if (query.status && ['aktif', 'nonaktif'].includes(query.status)) {
    where.status = query.status;
  }

  if (query.q) {
    const like = `%${escapeLike(String(query.q).trim())}%`;
    where[Op.or] = [{ nama: { [Op.like]: like } }, { email: { [Op.like]: like } }];
  }

  const result = await AkunAdministrator.findAndCountAll({
    where,
    attributes: SAFE_ATTRIBUTES,
    order: [['id', 'ASC']],
    limit,
    offset,
  });

  return { rows: result.rows, meta: buildMeta(result.count, { page, limit }) };
}

async function create(payload, akun) {
  await ensureEmailUnik(payload.email);

  const passwordHash = await bcrypt.hash(payload.password, SALT_ROUNDS);

  const baru = await AkunAdministrator.create({
    nama: payload.nama,
    email: payload.email,
    password_hash: passwordHash,
    status: payload.status || 'aktif',
  });

  await logActivity({
    akunId: akun.id,
    tindakan: 'tambah_akun',
    keterangan: `Menambahkan akun administrator "${baru.nama}" (${baru.email}).`,
  });

  return AkunAdministrator.findByPk(baru.id, { attributes: SAFE_ATTRIBUTES });
}

async function update(id, payload, akun) {
  const target = await AkunAdministrator.findByPk(id);
  if (!target) {
    throw new AppError('Akun administrator tidak ditemukan.', 404);
  }

  if (Object.keys(payload || {}).length === 0) {
    throw new AppError('Tidak ada data yang diubah.', 422);
  }

  if (payload.email !== undefined) {
    await ensureEmailUnik(payload.email, target.id);
  }

  if (payload.status === 'nonaktif' && Number(id) === Number(akun.id)) {
    throw new AppError('Anda tidak dapat menonaktifkan akun sendiri.', 400);
  }

  const changes = {};
  if (payload.nama !== undefined) changes.nama = payload.nama;
  if (payload.email !== undefined) changes.email = payload.email;
  if (payload.status !== undefined) changes.status = payload.status;
  if (payload.password) changes.password_hash = await bcrypt.hash(payload.password, SALT_ROUNDS);

  await target.update(changes);

  await logActivity({
    akunId: akun.id,
    tindakan: 'ubah_akun',
    keterangan: `Mengubah akun administrator "${target.nama}" (${target.email}).`,
  });

  return AkunAdministrator.findByPk(target.id, { attributes: SAFE_ATTRIBUTES });
}

async function updateStatus(id, status, akun) {
  const target = await AkunAdministrator.findByPk(id);
  if (!target) {
    throw new AppError('Akun administrator tidak ditemukan.', 404);
  }

  if (Number(id) === Number(akun.id) && status === 'nonaktif') {
    throw new AppError('Anda tidak dapat menonaktifkan akun sendiri.', 400);
  }

  if (target.status === 'aktif' && status === 'nonaktif') {
    const jumlahAktif = await AkunAdministrator.count({ where: { status: 'aktif' } });
    if (jumlahAktif <= 1) {
      throw new AppError('Minimal harus ada satu akun administrator yang aktif.', 400);
    }
  }

  if (target.status === status) {
    return AkunAdministrator.findByPk(target.id, { attributes: SAFE_ATTRIBUTES });
  }

  await target.update({ status });

  await logActivity({
    akunId: akun.id,
    tindakan: status === 'aktif' ? 'aktifkan_akun' : 'nonaktifkan_akun',
    keterangan: `Mengubah status akun "${target.nama}" (${target.email}) menjadi ${status}.`,
  });

  return AkunAdministrator.findByPk(target.id, { attributes: SAFE_ATTRIBUTES });
}

module.exports = { list, create, update, updateStatus };
