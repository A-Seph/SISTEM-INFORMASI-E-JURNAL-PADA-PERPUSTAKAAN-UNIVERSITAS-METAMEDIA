const jwt = require('jsonwebtoken');
const appConfig = require('../config/app');
const authService = require('../services/authService');
const { AkunAdministrator } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { success } = require('../utils/response');

const USER_COOKIE_NAME = 'ejurnal_user_token';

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

const loginMahasiswa = asyncHandler(async (req, res) => {
  const { token, user } = await authService.loginMahasiswa(req.body);

  res.cookie(USER_COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: appConfig.cookie.maxAgeMs,
  });

  return success(res, user, 'Login mahasiswa berhasil.');
});

const loginDosen = asyncHandler(async (req, res) => {
  const { token, user } = await authService.loginDosen(req.body);

  res.cookie(USER_COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: appConfig.cookie.maxAgeMs,
  });

  return success(res, user, 'Login dosen berhasil.');
});

const logout = asyncHandler(async (req, res) => {
  let akun = null;
  const token = req.cookies ? req.cookies[appConfig.cookie.name] : null;

  if (token) {
    try {
      const payload = jwt.verify(token, appConfig.jwt.secret);
      if (payload.role === 'admin') {
        akun = await AkunAdministrator.findByPk(payload.sub, { attributes: ['id', 'nama'] });
      }
    } catch {
      akun = null;
    }
  }

  await authService.logout(akun);
  res.clearCookie(appConfig.cookie.name, cookieOptions);

  return success(res, null, 'Logout berhasil.');
});

const logoutUser = asyncHandler(async (req, res) => {
  const token = req.cookies ? req.cookies[USER_COOKIE_NAME] : null;
  if (token) {
    try {
      const payload = jwt.verify(token, appConfig.jwt.secret);
      if (payload && ['mahasiswa', 'dosen'].includes(payload.role)) {
        console.info(`[AUDIT] Logout pengguna role=${payload.role} id=${payload.sub}`);
      }
    } catch {
      // Abaikan token tidak valid saat logout
    }
  }
  res.clearCookie(USER_COOKIE_NAME, cookieOptions);
  return success(res, null, 'Logout berhasil.');
});

const me = asyncHandler(async (req, res) => {
  const akun = await authService.getProfile(req.user.id);
  return success(res, akun, 'Profil administrator berhasil diambil.');
});

const meUser = asyncHandler(async (req, res) => {
  const token = req.cookies ? req.cookies[USER_COOKIE_NAME] : null;
  if (!token) {
    throw new AppError('Belum login.', 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, appConfig.jwt.secret);
  } catch {
    throw new AppError('Sesi tidak valid atau telah berakhir.', 401);
  }

  const user = await authService.getUserProfile(payload.sub, payload.role);
  return success(res, user, 'Profil pengguna berhasil diambil.');
});

const registerMahasiswa = asyncHandler(async (req, res) => {
  const { token, user } = await authService.registerMahasiswa(req.body);

  res.cookie(USER_COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: appConfig.cookie.maxAgeMs,
  });

  return res.status(201).json({
    success: true,
    message: 'Registrasi mahasiswa berhasil.',
    data: user,
  });
});

const registerDosen = asyncHandler(async (req, res) => {
  const { token, user } = await authService.registerDosen(req.body);

  res.cookie(USER_COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: appConfig.cookie.maxAgeMs,
  });

  return res.status(201).json({
    success: true,
    message: 'Registrasi dosen berhasil.',
    data: user,
  });
});

const loginGoogle = asyncHandler(async (req, res) => {
  const { token, user } = await authService.loginOrRegisterGoogle(req.body);

  res.cookie(USER_COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: appConfig.cookie.maxAgeMs,
  });

  return success(res, user, 'Login Google berhasil.');
});

module.exports = {
  login,
  loginMahasiswa,
  loginDosen,
  registerMahasiswa,
  registerDosen,
  loginGoogle,
  logout,
  logoutUser,
  me,
  meUser,
};
