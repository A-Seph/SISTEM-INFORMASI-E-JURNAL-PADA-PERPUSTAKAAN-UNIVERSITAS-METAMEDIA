const dashboardService = require('../services/dashboardService');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');

const ringkasan = asyncHandler(async (req, res) => {
  const data = await dashboardService.ringkasan();
  return success(res, data, 'Ringkasan dashboard berhasil diambil.');
});

module.exports = { ringkasan };
