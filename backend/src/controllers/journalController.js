const path = require('path');
const fs = require('fs/promises');
const { Op } = require('sequelize');
const journalService = require('../services/journalService');
const documentService = require('../services/documentService');
const { logActivity } = require('../services/activityService');
const { Jurnal } = require('../models');
const { coversDir } = require('../config/storage');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { success, created } = require('../utils/response');
const { sanitizeFilename } = require('../utils/fileHelper');

const list = asyncHandler(async (req, res) => {
  const { rows, meta } = await journalService.list(req.query);
  return success(res, rows, 'Daftar jurnal berhasil diambil.', meta);
});

const search = asyncHandler(async (req, res) => {
  const { rows, meta } = await journalService.search(req.query);
  return success(res, rows, 'Hasil pencarian jurnal berhasil diambil.', meta);
});

const detail = asyncHandler(async (req, res) => {
  const jurnal = await journalService.findDetail(req.params.id);
  return success(res, jurnal, 'Detail jurnal berhasil diambil.');
});

const adminList = asyncHandler(async (req, res) => {
  const { rows, meta } = await journalService.adminList(req.query);
  return success(res, rows, 'Daftar jurnal berhasil diambil.', meta);
});

const adminDetail = asyncHandler(async (req, res) => {
  const jurnal = await journalService.findDetail(req.params.id, { admin: true });
  return success(res, jurnal, 'Detail jurnal berhasil diambil.');
});

const create = asyncHandler(async (req, res) => {
  const jurnal = await journalService.create(req.body, req.akun);
  return created(res, jurnal, 'Jurnal berhasil ditambahkan.');
});

const update = asyncHandler(async (req, res) => {
  const jurnal = await journalService.update(req.params.id, req.body, req.akun);
  return success(res, jurnal, 'Jurnal berhasil diperbarui.');
});

const remove = asyncHandler(async (req, res) => {
  const data = await journalService.remove(req.params.id, req.akun);
  return success(res, data, 'Jurnal berhasil dihapus.');
});

const uploadCover = asyncHandler(async (req, res) => {
  const jurnal = await Jurnal.findByPk(req.params.id);
  if (!jurnal) {
    throw new AppError('Jurnal tidak ditemukan.', 404);
  }

  const previousCoverPath = jurnal.cover_path;
  const coverUrl = `/api/covers/${req.file.filename}`;
  await jurnal.update({ cover_path: coverUrl });

  if (previousCoverPath && previousCoverPath !== coverUrl) {
    const usedByOther = await Jurnal.count({
      where: {
        cover_path: previousCoverPath,
        id: { [Op.ne]: jurnal.id },
      },
    });
    if (usedByOther === 0) {
      const oldFilename = path.basename(previousCoverPath);
      const oldFilePath = path.join(coversDir, oldFilename);
      await fs.unlink(oldFilePath).catch(() => {});
    }
  }

  if (req.akun && req.akun.id) {
    await logActivity({
      akunId: req.akun.id,
      tindakan: 'unggah_cover',
      keterangan: `Mengunggah sampul untuk jurnal "${jurnal.judul}".`,
    });
  }

  return success(res, { id: jurnal.id, cover_path: coverUrl }, 'Cover jurnal berhasil diunggah.');
});

const read = asyncHandler(async (req, res, next) => {
  const { dokumen, absolutePath } = await documentService.resolveBaca(
    req.params.id,
    req.query.dokumen
  );

  const asciiName = sanitizeFilename(dokumen.nama_file).replace(/[^\x20-\x7E]/g, '_');
  const disposition = `inline; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(
    dokumen.nama_file
  )}`;

  res.sendFile(
    absolutePath,
    {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': disposition,
        'Cache-Control': 'private, no-store, max-age=0',
        'X-Content-Type-Options': 'nosniff',
      },
    },
    (error) => {
      if (error) next(error);
    }
  );
});

module.exports = {
  list,
  search,
  detail,
  adminList,
  adminDetail,
  create,
  update,
  remove,
  uploadCover,
  read,
};
