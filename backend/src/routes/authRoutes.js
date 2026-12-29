const express = require('express');
const {
  loginRules,
  loginMahasiswaRules,
  loginDosenRules,
  registerMahasiswaRules,
  registerDosenRules,
} = require('../validators/authValidator');
const validate = require('../middlewares/validate');
const authenticate = require('../middlewares/authenticate');
const { loginLimiter } = require('../middlewares/rateLimiters');
const authController = require('../controllers/authController');

const router = express.Router();

// Administrator
router.post('/login', loginLimiter, validate(loginRules), authController.login);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.me);

// Mahasiswa & Dosen
router.post('/mahasiswa/login', loginLimiter, validate(loginMahasiswaRules), authController.loginMahasiswa);
router.post('/mahasiswa/register', loginLimiter, validate(registerMahasiswaRules), authController.registerMahasiswa);
router.post('/dosen/login', loginLimiter, validate(loginDosenRules), authController.loginDosen);
router.post('/dosen/register', loginLimiter, validate(registerDosenRules), authController.registerDosen);
router.post('/google', loginLimiter, authController.loginGoogle);
router.post('/user/logout', authController.logoutUser);
router.get('/user/me', authController.meUser);

module.exports = router;
