const express = require('express');
const authenticate = require('../middlewares/authenticate');
const authorizeAdmin = require('../middlewares/authorizeAdmin');
const validate = require('../middlewares/validate');
const dashboardController = require('../controllers/dashboardController');
const reportController = require('../controllers/reportController');
const accountController = require('../controllers/accountController');
const journalController = require('../controllers/journalController');
const {
  idParam,
  paginationRules,
  tahunRules,
  kategoriFilterRule,
  statusJurnalRule,
  qRule,
} = require('../validators/commonValidator');
const {
  createAkunRules,
  updateAkunRules,
  statusAkunRules,
} = require('../validators/accountValidator');

const router = express.Router();

router.use(authenticate, authorizeAdmin);

router.get('/dashboard', dashboardController.ringkasan);

router.get(
  '/reports/journals',
  validate([...paginationRules, tahunRules, kategoriFilterRule, statusJurnalRule, qRule]),
  reportController.laporanJurnal
);

router.get(
  '/journals',
  validate([...paginationRules, tahunRules, kategoriFilterRule, statusJurnalRule, qRule]),
  journalController.adminList
);

router.get('/journals/:id', validate([idParam]), journalController.adminDetail);

router.get('/users', validate([...paginationRules, qRule]), accountController.list);

router.post('/users', validate(createAkunRules), accountController.create);

router.put('/users/:id', validate([idParam, ...updateAkunRules]), accountController.update);

router.patch(
  '/users/:id/status',
  validate([idParam, ...statusAkunRules]),
  accountController.updateStatus
);

module.exports = router;
