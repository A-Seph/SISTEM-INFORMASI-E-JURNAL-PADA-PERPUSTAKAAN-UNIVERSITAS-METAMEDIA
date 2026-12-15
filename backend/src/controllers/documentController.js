const documentService = require('../services/documentService');
const asyncHandler = require('../utils/asyncHandler');
const { success, created } = require('../utils/response');

const upload = asyncHandler(async (req, res) => {
  const dokumen = await documentService.upload(
    req.params.id,
    req.file,
    req.body,
    req.akun
  );

  return created(
    res,
    {
      id: dokumen.id,
      jurnal_id: dokumen.jurnal_id,
      nama_file: dokumen.nama_file,
      format_file: dokumen.format_file,
      ukuran_file: dokumen.ukuran_file,
      status_akses: dokumen.status_akses,
    },
    'Dokumen jurnal berhasil diunggah.'
  );
});

const remove = asyncHandler(async (req, res) => {
  const data = await documentService.remove(req.params.id, req.params.docId, req.akun);
  return success(res, data, 'Dokumen jurnal berhasil dihapus.');
});

module.exports = { upload, remove };
