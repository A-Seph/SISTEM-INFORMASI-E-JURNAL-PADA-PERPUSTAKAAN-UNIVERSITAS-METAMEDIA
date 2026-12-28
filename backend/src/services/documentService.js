const crypto = require('crypto');
const path = require('path');
const fs = require('fs/promises');
const { sequelize, Jurnal, DokumenJurnal } = require('../models');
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

async function assertPdfMagicBytes(filePath) {
  const handle = await fs.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(5);
    const { bytesRead } = await handle.read(buffer, 0, 5, 0);
    if (bytesRead < 5 || buffer.toString('ascii') !== '%PDF-') {
      throw new AppError('Berkas bukan dokumen PDF yang valid.', 422);
    }
  } finally {
    await handle.close();
  }
}

async function upload(jurnalId, file, payload, akun) {
  let destination = null;
  let moved = false;
  let committed = false;
  const oldFilePaths = [];

  try {
    const jurnal = await findJurnal(jurnalId);

    await assertPdfMagicBytes(file.path);

    const extension = path.extname(file.originalname).toLowerCase() || '.pdf';
    const storedName = `${Date.now()}-${crypto.randomUUID()}${extension}`;
    destination = path.join(storageDir, storedName);

    await fs.mkdir(storageDir, { recursive: true });
    await moveFile(file.path, destination);
    moved = true;

    const stat = await fs.stat(destination);

    if (stat.size > maxFileSizeMb * 1024 * 1024) {
      await fs.unlink(destination).catch(() => {});
      moved = false;
      throw new AppError(`Ukuran berkas melebihi batas maksimal ${maxFileSizeMb} MB.`, 422);
    }

    const mode = (payload.mode || 'tambah').toLowerCase();

    const dokumen = await sequelize.transaction(async (transaction) => {
      let existing = [];
      if (mode === 'ganti') {
        existing = await DokumenJurnal.findAll({
          where: { jurnal_id: jurnal.id },
          transaction,
        });
      }

      const created = await DokumenJurnal.create(
        {
          jurnal_id: jurnal.id,
          nama_file: sanitizeFilename(file.originalname),
          lokasi_file: path.relative(rootDir, destination).split(path.sep).join('/'),
          format_file: path.extname(storedName).replace('.', '').toUpperCase() || 'PDF',
          ukuran_file: stat.size,
          status_akses: payload.status_akses || 'diizinkan',
        },
        { transaction }
      );

      if (mode === 'ganti' && existing.length > 0) {
        for (const item of existing) {
          oldFilePaths.push(item.lokasi_file);
          await item.destroy({ transaction });
        }
      }

      return created;
    });

    committed = true;

    for (const oldPath of oldFilePaths) {
      try {
        await removeStoredFile(oldPath);
      } catch (error) {
        console.error('[GAGAL MENGHAPUS BERKAS LAMA]', error.message);
      }
    }

    await logActivity({
      akunId: akun.id,
      tindakan: 'unggah_dokumen',
      keterangan: `Mengunggah dokumen "${dokumen.nama_file}" untuk jurnal "${jurnal.judul}".`,
    });

    return dokumen;
  } catch (error) {
    if (!moved) {
      await removeTempFile(file.path);
    } else if (!committed && destination) {
      await fs.unlink(destination).catch(() => {});
    }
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
