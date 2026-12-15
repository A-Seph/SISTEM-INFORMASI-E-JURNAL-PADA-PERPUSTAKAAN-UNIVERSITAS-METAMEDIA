const express = require('express');
const { loginRules } = require('../validators/authValidator');
const validate = require('../middlewares/validate');
const authenticate = require('../middlewares/authenticate');
const { loginLimiter } = require('../middlewares/rateLimiters');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/login', loginLimiter, validate(loginRules), authController.login);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.me);

module.exports = router;
