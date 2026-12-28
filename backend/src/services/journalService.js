const path = require('path');
const fs = require('fs/promises');
const { Op } = require('sequelize');
const { sequelize, Jurnal, Kategori, DokumenJurnal } = require('../models');
const { coversDir } = require('../config/storage');
const AppError = require('../utils/AppError');
const { getPagination, buildMeta } = require('../utils/pagination');
const { logActivity } = require('./activityService');
const { removeStoredFile } = require('../utils/fileHelper');

const JURNAL_ATTRIBUTES = [
  'id',
  'judul',
  'penulis',
  'abstrak',
  'tahun_terbit',
  'kata_kunci',
  'kategori_id',
  'penerbit',
  'status_publikasi',
];

const KATEGORI_ATTRIBUTES = ['id', 'nama_kategori', 'deskripsi'];
const DOKUMEN_PUBLIC_ATTRIBUTES = ['id', 'nama_file', 'format_file', 'ukuran_file', 'status_akses'];

function escapeLike(value) {
  return String(value).replace(/[\\%_]/g, (char) => `\\${char}`);
}

async function resolveKategoriId(value) {
  if (value === undefined || value === null || value === '') return null;

  const isId = /^\d+$/.test(String(value).trim());
  const kategori = await Kategori.findOne({
    where: isId ? { id: Number(value) } : { nama_kategori: String(value).trim() },
    attributes: ['id'],
  });

  return kategori ? kategori.id : null;
}

async function ensureKategori(kategoriId) {
  const kategori = await Kategori.findByPk(kategoriId, { attributes: ['id'] });
  if (!kategori) {
    throw new AppError('Data yang dikirim tidak valid.', 422, [
      { field: 'kategori_id', message: 'Kategori tidak ditemukan.' },
    ]);
  }
  return kategori;
}

function buildPublicWhere({ kategoriId, tahun }) {
  const where = { status_publikasi: 'published' };
  if (tahun) where.tahun_terbit = Number(tahun);
  if (kategoriId) where.kategori_id = kategoriId;
  return where;
}

async function list(query = {}) {
  const { page, limit, offset } = getPagination(query);
  const meta = buildMeta(0, { page, limit });

  let kategoriId = null;
  if (query.kategori) {
    kategoriId = await resolveKategoriId(query.kategori);
    if (!kategoriId) {
      return { rows: [], meta };
    }
  }

  const where = buildPublicWhere({ kategoriId, tahun: query.tahun });

  const result = await Jurnal.findAndCountAll({
    where,
    attributes: JURNAL_ATTRIBUTES,
    include: [{ model: Kategori, as: 'kategori', attributes: KATEGORI_ATTRIBUTES }],
    order: [
      ['tahun_terbit', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
    distinct: true,
  });

  return { rows: result.rows, meta: buildMeta(result.count, { page, limit }) };
}

async function search(query = {}) {
  const keyword = String(query.q || '').trim();
  if (!keyword) {
    throw new AppError('Kata kunci pencarian wajib diisi.', 422, [
      { field: 'q', message: 'Kata kunci pencarian wajib diisi.' },
    ]);
  }

  const { page, limit, offset } = getPagination(query);
  const meta = buildMeta(0, { page, limit });

  let kategoriId = null;
  if (query.kategori) {
    kategoriId = await resolveKategoriId(query.kategori);
    if (!kategoriId) {
      return { rows: [], meta };
    }
  }

  const like = `%${escapeLike(keyword)}%`;
  const where = buildPublicWhere({ kategoriId, tahun: query.tahun });

  where[Op.or] = [
    { judul: { [Op.like]: like } },
    { penulis: { [Op.like]: like } },
    { kata_kunci: { [Op.like]: like } },
    { abstrak: { [Op.like]: like } },
    { penerbit: { [Op.like]: like } },
  ];

  const result = await Jurnal.findAndCountAll({
    where,
    attributes: JURNAL_ATTRIBUTES,
    include: [{ model: Kategori, as: 'kategori', attributes: KATEGORI_ATTRIBUTES }],
    order: [
      ['tahun_terbit', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
    distinct: true,
  });

  return { rows: result.rows, meta: buildMeta(result.count, { page, limit }) };
}

async function findDetail(id, { admin = false } = {}) {
  const jurnal = await Jurnal.findByPk(id, {
    attributes: JURNAL_ATTRIBUTES,
    include: [
      { model: Kategori, as: 'kategori', attributes: KATEGORI_ATTRIBUTES },
      {
        model: DokumenJurnal,
        as: 'daftar_dokumen',
        attributes: DOKUMEN_PUBLIC_ATTRIBUTES,
        required: false,
        ...(admin ? {} : { where: { status_akses: 'diizinkan' } }),
      },
    ],
  });

  if (!jurnal) {
    throw new AppError('Jurnal tidak ditemukan.', 404);
  }

  if (!admin && jurnal.status_publikasi !== 'published') {
    throw new AppError('Jurnal tidak ditemukan atau belum dipublikasikan.', 404);
  }

  return jurnal;
}

async function adminList(query = {}) {
  const { page, limit, offset } = getPagination(query);

  const where = {};

  if (query.status && ['published', 'draft'].includes(query.status)) {
    where.status_publikasi = query.status;
  }

  if (query.tahun) where.tahun_terbit = Number(query.tahun);

  let kategoriId = null;
  if (query.kategori) {
    kategoriId = await resolveKategoriId(query.kategori);
    if (!kategoriId) {
      return { rows: [], meta: buildMeta(0, { page, limit }) };
    }
    where.kategori_id = kategoriId;
  }

  if (query.q) {
    const like = `%${escapeLike(String(query.q).trim())}%`;
    where[Op.or] = [
      { judul: { [Op.like]: like } },
      { penulis: { [Op.like]: like } },
      { kata_kunci: { [Op.like]: like } },
    ];
  }

  const result = await Jurnal.findAndCountAll({
    where,
    attributes: JURNAL_ATTRIBUTES,
    include: [{ model: Kategori, as: 'kategori', attributes: KATEGORI_ATTRIBUTES }],
    order: [
      ['tahun_terbit', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
    distinct: true,
  });

  const ids = result.rows.map((row) => row.id);
  let jumlahDokumen = new Map();

  if (ids.length > 0) {
    const rows = await DokumenJurnal.findAll({
      attributes: [
        'jurnal_id',
        [sequelize.fn('COUNT', sequelize.col('id')), 'jumlah'],
      ],
      where: { jurnal_id: { [Op.in]: ids } },
      group: ['jurnal_id'],
      raw: true,
    });
    jumlahDokumen = new Map(rows.map((row) => [Number(row.jurnal_id), Number(row.jumlah)]));
  }

  const rows = result.rows.map((row) => ({
    ...row.toJSON(),
    jumlah_dokumen: jumlahDokumen.get(Number(row.id)) || 0,
  }));

  return { rows, meta: buildMeta(result.count, { page, limit }) };
}

async function create(payload, akun) {
  await ensureKategori(payload.kategori_id);

  const jurnal = await Jurnal.create({
    judul: payload.judul,
    penulis: payload.penulis,
    abstrak: payload.abstrak,
    tahun_terbit: payload.tahun_terbit,
    kata_kunci: payload.kata_kunci,
    kategori_id: payload.kategori_id,
    penerbit: payload.penerbit,
    status_publikasi: payload.status_publikasi || 'published',
  });

  await logActivity({
    akunId: akun.id,
    tindakan: 'tambah_jurnal',
    keterangan: `Menambahkan jurnal "${jurnal.judul}".`,
  });

  return findDetail(jurnal.id, { admin: true });
}

async function update(id, payload, akun) {
  const jurnal = await Jurnal.findByPk(id);
  if (!jurnal) {
    throw new AppError('Jurnal tidak ditemukan.', 404);
  }

  const fields = Object.keys(payload || {});
  if (fields.length === 0) {
    throw new AppError('Tidak ada data yang diubah.', 422);
  }

  if (payload.kategori_id !== undefined) {
    await ensureKategori(payload.kategori_id);
  }

  const allowed = [
    'judul',
    'penulis',
    'abstrak',
    'tahun_terbit',
    'kata_kunci',
    'kategori_id',
    'penerbit',
    'status_publikasi',
  ];

  const changes = {};
  allowed.forEach((field) => {
    if (payload[field] !== undefined) changes[field] = payload[field];
  });

  await jurnal.update(changes);

  await logActivity({
    akunId: akun.id,
    tindakan: 'ubah_jurnal',
    keterangan: `Mengubah jurnal "${jurnal.judul}" (${Object.keys(changes).join(', ')}).`,
  });

  return findDetail(jurnal.id, { admin: true });
}

async function remove(id, akun) {
  const jurnal = await Jurnal.findByPk(id, {
    include: [{ model: DokumenJurnal, as: 'daftar_dokumen', required: false }],
  });

  if (!jurnal) {
    throw new AppError('Jurnal tidak ditemukan.', 404);
  }

  for (const dokumen of jurnal.daftar_dokumen || []) {
    try {
      await removeStoredFile(dokumen.lokasi_file);
    } catch (error) {
      console.error('[GAGAL MENGHAPUS BERKAS]', error.message);
    }
  }

  const previousCoverPath = jurnal.cover_path;
  const judul = jurnal.judul;
  await jurnal.destroy();

  if (previousCoverPath) {
    const usedByOther = await Jurnal.count({ where: { cover_path: previousCoverPath } });
    if (usedByOther === 0) {
      const oldCoverFile = path.join(coversDir, path.basename(previousCoverPath));
      await fs.unlink(oldCoverFile).catch(() => {});
    }
  }

  await logActivity({
    akunId: akun.id,
    tindakan: 'hapus_jurnal',
    keterangan: `Menghapus jurnal "${judul}".`,
  });

  return { id: Number(id), judul };
}

module.exports = {
  list,
  search,
  findDetail,
  adminList,
  create,
  update,
  remove,
  resolveKategoriId,
};
