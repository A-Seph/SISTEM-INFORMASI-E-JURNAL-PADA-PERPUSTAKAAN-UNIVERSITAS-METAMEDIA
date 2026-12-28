const { Op } = require('sequelize');
const { sequelize, Kategori, Jurnal } = require('../models');
const AppError = require('../utils/AppError');
const { logActivity } = require('./activityService');

async function list() {
  const kategori = await Kategori.findAll({
    attributes: ['id', 'nama_kategori', 'deskripsi'],
    order: [['nama_kategori', 'ASC']],
  });

  const jumlah = await Jurnal.findAll({
    attributes: [
      'kategori_id',
      [sequelize.fn('COUNT', sequelize.col('id')), 'jumlah'],
    ],
    where: { status_publikasi: 'published' },
    group: ['kategori_id'],
    raw: true,
  });

  const petaJumlah = new Map(jumlah.map((row) => [Number(row.kategori_id), Number(row.jumlah)]));

  return kategori.map((item) => ({
    ...item.toJSON(),
    jumlah_jurnal: petaJumlah.get(Number(item.id)) || 0,
  }));
}

async function ensureNamaUnik(namaKategori, excludeId = null) {
  const where = { nama_kategori: namaKategori };
  if (excludeId) where.id = { [Op.ne]: excludeId };

  const existing = await Kategori.findOne({ where, attributes: ['id'] });
  if (existing) {
    throw new AppError('Data yang dikirim tidak valid.', 422, [
      { field: 'nama_kategori', message: 'Nama kategori sudah digunakan.' },
    ]);
  }
}

async function create(payload, akun) {
  await ensureNamaUnik(payload.nama_kategori);

  const kategori = await Kategori.create({
    nama_kategori: payload.nama_kategori,
    deskripsi: payload.deskripsi || null,
  });

  await logActivity({
    akunId: akun.id,
    tindakan: 'tambah_kategori',
    keterangan: `Menambahkan kategori "${kategori.nama_kategori}".`,
  });

  return kategori;
}

async function update(id, payload, akun) {
  const kategori = await Kategori.findByPk(id);
  if (!kategori) {
    throw new AppError('Kategori tidak ditemukan.', 404);
  }

  if (Object.keys(payload || {}).length === 0) {
    throw new AppError('Tidak ada data yang diubah.', 422);
  }

  if (payload.nama_kategori !== undefined) {
    await ensureNamaUnik(payload.nama_kategori, kategori.id);
  }

  await kategori.update({
    ...(payload.nama_kategori !== undefined ? { nama_kategori: payload.nama_kategori } : {}),
    ...(payload.deskripsi !== undefined ? { deskripsi: payload.deskripsi || null } : {}),
  });

  await logActivity({
    akunId: akun.id,
    tindakan: 'ubah_kategori',
    keterangan: `Mengubah kategori "${kategori.nama_kategori}".`,
  });

  return kategori;
}

async function remove(id, akun) {
  const kategori = await Kategori.findByPk(id);
  if (!kategori) {
    throw new AppError('Kategori tidak ditemukan.', 404);
  }

  const jumlahJurnal = await Jurnal.count({ where: { kategori_id: kategori.id } });
  if (jumlahJurnal > 0) {
    throw new AppError(
      `Kategori tidak dapat dihapus karena masih digunakan oleh ${jumlahJurnal} jurnal.`,
      409
    );
  }

  const nama = kategori.nama_kategori;
  await kategori.destroy();

  await logActivity({
    akunId: akun.id,
    tindakan: 'hapus_kategori',
    keterangan: `Menghapus kategori "${nama}".`,
  });

  return { id: Number(id), nama_kategori: nama };
}

module.exports = { list, create, update, remove };
