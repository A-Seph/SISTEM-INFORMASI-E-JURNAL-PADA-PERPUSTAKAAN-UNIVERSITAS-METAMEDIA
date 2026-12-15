const { Op } = require('sequelize');
const { Jurnal, Kategori } = require('../models');
const { getPagination, buildMeta } = require('../utils/pagination');
const { resolveKategoriId } = require('./journalService');

const JURNAL_ATTRIBUTES = [
  'id',
  'judul',
  'penulis',
  'tahun_terbit',
  'kata_kunci',
  'penerbit',
  'status_publikasi',
  'kategori_id',
];

function escapeLike(value) {
  return String(value).replace(/[\\%_]/g, (char) => `\\${char}`);
}

async function laporanJurnal(query = {}) {
  const { page, limit, offset } = getPagination(query, { limit: 100, maxLimit: 200 });

  const where = {};

  if (query.tahun) where.tahun_terbit = Number(query.tahun);

  if (query.status && ['published', 'draft'].includes(query.status)) {
    where.status_publikasi = query.status;
  }

  let kategoriId = null;
  if (query.kategori) {
    kategoriId = await resolveKategoriId(query.kategori);
    if (!kategoriId) {
      return {
        rows: [],
        meta: buildMeta(0, { page, limit }),
        ringkasan: { total: 0, published: 0, draft: 0 },
        filter: { kategori: query.kategori, tahun: query.tahun || null, status: query.status || null },
      };
    }
    where.kategori_id = kategoriId;
  }

  if (query.q) {
    const like = `%${escapeLike(String(query.q).trim())}%`;
    where[Op.or] = [
      { judul: { [Op.like]: like } },
      { penulis: { [Op.like]: like } },
    ];
  }

  const filterTanpaStatus = { ...where };
  delete filterTanpaStatus.status_publikasi;

  const [result, total, published, draft] = await Promise.all([
    Jurnal.findAndCountAll({
      where,
      attributes: JURNAL_ATTRIBUTES,
      include: [{ model: Kategori, as: 'kategori', attributes: ['id', 'nama_kategori'] }],
      order: [
        ['tahun_terbit', 'DESC'],
        ['judul', 'ASC'],
      ],
      limit,
      offset,
      distinct: true,
    }),
    Jurnal.count({ where: filterTanpaStatus }),
    Jurnal.count({ where: { ...filterTanpaStatus, status_publikasi: 'published' } }),
    Jurnal.count({ where: { ...filterTanpaStatus, status_publikasi: 'draft' } }),
  ]);

  return {
    rows: result.rows,
    meta: buildMeta(result.count, { page, limit }),
    ringkasan: { total, published, draft },
    filter: {
      kategori: query.kategori || null,
      tahun: query.tahun || null,
      status: query.status || null,
      q: query.q || null,
    },
    dibuat_pada: new Date(),
  };
}

module.exports = { laporanJurnal };
