const express = require('express');
const journalController = require('../controllers/journalController');
const validate = require('../middlewares/validate');
const {
  idParam,
  paginationRules,
  tahunRules,
  kategoriFilterRule,
} = require('../validators/commonValidator');
const { searchRules } = require('../validators/journalValidator');

const router = express.Router();

router.get(
  '/',
  validate([...paginationRules, tahunRules, kategoriFilterRule]),
  journalController.list
);

router.get(
  '/search',
  validate([...searchRules, ...paginationRules, tahunRules, kategoriFilterRule]),
  journalController.search
);

router.get('/:id', validate([idParam]), journalController.detail);

router.get('/:id/read', validate([idParam]), journalController.read);

module.exports = router;
