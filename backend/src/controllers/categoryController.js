const categoryService = require('../services/categoryService');
const asyncHandler = require('../utils/asyncHandler');
const { success, created } = require('../utils/response');

const list = asyncHandler(async (req, res) => {
  const data = await categoryService.list();
  return success(res, data, 'Daftar kategori berhasil diambil.');
});

const create = asyncHandler(async (req, res) => {
  const kategori = await categoryService.create(req.body, req.akun);
  return created(res, kategori, 'Kategori berhasil ditambahkan.');
});

const update = asyncHandler(async (req, res) => {
  const kategori = await categoryService.update(req.params.id, req.body, req.akun);
  return success(res, kategori, 'Kategori berhasil diperbarui.');
});

const remove = asyncHandler(async (req, res) => {
  const data = await categoryService.remove(req.params.id, req.akun);
  return success(res, data, 'Kategori berhasil dihapus.');
});

module.exports = { list, create, update, remove };
