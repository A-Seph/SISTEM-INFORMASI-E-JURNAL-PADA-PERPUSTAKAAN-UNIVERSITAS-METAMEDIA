const accountService = require('../services/accountService');
const asyncHandler = require('../utils/asyncHandler');
const { success, created } = require('../utils/response');

const list = asyncHandler(async (req, res) => {
  const { rows, meta } = await accountService.list(req.query);
  return success(res, rows, 'Daftar akun administrator berhasil diambil.', meta);
});

const create = asyncHandler(async (req, res) => {
  const akunBaru = await accountService.create(req.body, req.akun);
  return created(res, akunBaru, 'Akun administrator berhasil ditambahkan.');
});

const update = asyncHandler(async (req, res) => {
  const akunBaru = await accountService.update(req.params.id, req.body, req.akun);
  return success(res, akunBaru, 'Akun administrator berhasil diperbarui.');
});

const updateStatus = asyncHandler(async (req, res) => {
  const akunBaru = await accountService.updateStatus(
    req.params.id,
    req.body.status,
    req.akun
  );
  return success(res, akunBaru, 'Status akun administrator berhasil diperbarui.');
});

module.exports = { list, create, update, updateStatus };
