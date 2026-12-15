const crypto = require('crypto');
const path = require('path');
const fs = require('fs/promises');
const { Jurnal, DokumenJurnal } = require('../models');
const AppError = require('../utils/AppError');
const { storageDir, rootDir, maxFileSizeMb } = require('../config/storage');
const {
  moveFile,
  removeStoredFile,
  resolveStoredPath,
  fileExists,
  sanitizeFilename,
  removeTempFile,
} = require('../utils/fileHelper');
const { logActivity } = require('./activityService');

const DOKUMEN_ATTRIBUTES = [
  'id',
  'jurnal_id',
  'nama_file',
  'format_file',
  'ukuran_file',
  'status_akses',
];

async function findJurnal(jurnalId) {
  const jurnal = await Jurnal.findByPk(jurnalId, { attributes: ['id', 'judul', 'status_publikasi'] });
  if (!jurnal) {
    throw new AppError('Jurnal tidak ditemukan.', 404);
  }
  return jurnal;
}

async function upload(jurnalId, file, payload, akun) {
  try {
    const jurnal = await findJurnal(jurnalId);

    const extension = path.extname(file.originalname).toLowerCase() || '.pdf';
    const storedName = `${Date.now()}-${crypto.randomUUID()}${extension}`;
    const destination = path.join(storageDir, storedName);

    await fs.mkdir(storageDir, { recursive: true });
    await moveFile(file.path, destination);

    const stat = await fs.stat(destination);

    if (stat.size > maxFileSizeMb * 1024 * 1024) {
      await fs.unlink(destination).catch(() => {});
      throw new AppError(`Ukuran berkas melebihi batas maksimal ${maxFileSizeMb} MB.`, 422);
    }

    const mode = (payload.mode || 'tambah').toLowerCase();

    if (mode === 'ganti') {
      const existing = await DokumenJurnal.findAll({ where: { jurnal_id: jurnal.id } });
      for (const dokumen of existing) {
        try {
          await removeStoredFile(dokumen.lokasi_file);
        } catch (error) {
          console.error('[GAGAL MENGHAPUS BERKAS LAMA]', error.message);
        }
        await dokumen.destroy();
      }
    }

    const dokumen = await DokumenJurnal.create({
      jurnal_id: jurnal.id,
      nama_file: sanitizeFilename(file.originalname),
      lokasi_file: path.relative(rootDir, destination).split(path.sep).join('/'),
      format_file: path.extname(storedName).replace('.', '').toUpperCase() || 'PDF',
      ukuran_file: stat.size,
      status_akses: payload.status_akses || 'diizinkan',
    });

    await logActivity({
      akunId: akun.id,
      tindakan: 'unggah_dokumen',
      keterangan: `Mengunggah dokumen "${dokumen.nama_file}" untuk jurnal "${jurnal.judul}".`,
    });

    return dokumen;
  } catch (error) {
    await removeTempFile(file.path);
    throw error;
  }
}

async function remove(jurnalId, dokumenId, akun) {
  const jurnal = await findJurnal(jurnalId);

  const dokumen = await DokumenJurnal.findOne({
    where: { id: dokumenId, jurnal_id: jurnal.id },
  });

  if (!dokumen) {
    throw new AppError('Dokumen jurnal tidak ditemukan.', 404);
  }

  try {
    await removeStoredFile(dokumen.lokasi_file);
  } catch (error) {
    console.error('[GAGAL MENGHAPUS BERKAS]', error.message);
  }

  const namaFile = dokumen.nama_file;
  await dokumen.destroy();

  await logActivity({
    akunId: akun.id,
    tindakan: 'hapus_dokumen',
    keterangan: `Menghapus dokumen "${namaFile}" dari jurnal "${jurnal.judul}".`,
  });

  return { id: Number(dokumenId), nama_file: namaFile };
}

async function resolveBaca(jurnalId, dokumenId = null) {
  const jurnal = await Jurnal.findByPk(jurnalId, {
    attributes: ['id', 'judul', 'status_publikasi'],
    include: [
      {
        model: DokumenJurnal,
        as: 'daftar_dokumen',
        required: false,
        attributes: ['id', 'nama_file', 'lokasi_file', 'format_file', 'status_akses'],
      },
    ],
    order: [[{ model: DokumenJurnal, as: 'daftar_dokumen' }, 'id', 'ASC']],
  });

  if (!jurnal || jurnal.status_publikasi !== 'published') {
    throw new AppError('Jurnal tidak ditemukan atau belum dipublikasikan.', 404);
  }

  const semuaDokumen = jurnal.daftar_dokumen || [];

  let dokumen = null;
  if (dokumenId) {
    dokumen = semuaDokumen.find((item) => Number(item.id) === Number(dokumenId));
    if (!dokumen) {
      throw new AppError('Dokumen jurnal tidak ditemukan.', 404);
    }
    if (dokumen.status_akses !== 'diizinkan') {
      throw new AppError('Dokumen ini tidak tersedia untuk diakses publik.', 403);
    }
  } else {
    dokumen = semuaDokumen.find((item) => item.status_akses === 'diizinkan');
    if (!dokumen) {
      throw new AppError('Dokumen jurnal belum tersedia untuk dibaca.', 404);
    }
  }

  const absolutePath = resolveStoredPath(dokumen.lokasi_file);
  const tersedia = await fileExists(absolutePath);

  if (!absolutePath || !tersedia) {
    throw new AppError('Berkas dokumen tidak ditemukan pada penyimpanan server.', 404);
  }

  return { jurnal, dokumen, absolutePath };
}

module.exports = {
  upload,
  remove,
  resolveBaca,
  DOKUMEN_ATTRIBUTES,
};
