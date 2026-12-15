const jwt = require('jsonwebtoken');
const appConfig = require('../config/app');
const authService = require('../services/authService');
const { AkunAdministrator } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');

const cookieOptions = {
  httpOnly: true,
  secure: appConfig.cookie.secure,
  sameSite: appConfig.cookie.sameSite,
  path: '/',
};

const login = asyncHandler(async (req, res) => {
  const { token, akun } = await authService.login(req.body);

  res.cookie(appConfig.cookie.name, token, {
    ...cookieOptions,
    maxAge: appConfig.cookie.maxAgeMs,
  });

  return success(res, akun, 'Login berhasil.');
});

const logout = asyncHandler(async (req, res) => {
  let akun = null;
  const token = req.cookies ? req.cookies[appConfig.cookie.name] : null;

  if (token) {
    try {
      const payload = jwt.verify(token, appConfig.jwt.secret);
      akun = await AkunAdministrator.findByPk(payload.sub, { attributes: ['id', 'nama'] });
    } catch {
      akun = null;
    }
  }

  await authService.logout(akun);
  res.clearCookie(appConfig.cookie.name, cookieOptions);

  return success(res, null, 'Logout berhasil.');
});

const me = asyncHandler(async (req, res) => {
  const akun = await authService.getProfile(req.user.id);
  return success(res, akun, 'Profil administrator berhasil diambil.');
});

module.exports = { login, logout, me };
