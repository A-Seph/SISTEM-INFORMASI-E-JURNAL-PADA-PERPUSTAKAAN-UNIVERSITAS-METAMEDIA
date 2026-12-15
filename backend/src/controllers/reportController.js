const reportService = require('../services/reportService');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');

const laporanJurnal = asyncHandler(async (req, res) => {
  const { rows, meta, ringkasan, filter, dibuat_pada } = await reportService.laporanJurnal(
    req.query
  );

  return success(
    res,
    { ringkasan, filter, dibuat_pada, jurnal: rows },
    'Laporan koleksi jurnal berhasil diambil.',
    meta
  );
});

module.exports = { laporanJurnal };
