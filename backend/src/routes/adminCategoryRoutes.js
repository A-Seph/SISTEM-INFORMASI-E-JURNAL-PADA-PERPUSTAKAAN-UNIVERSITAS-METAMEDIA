const express = require('express');
const authenticate = require('../middlewares/authenticate');
const authorizeAdmin = require('../middlewares/authorizeAdmin');
const validate = require('../middlewares/validate');
const categoryController = require('../controllers/categoryController');
const { idParam } = require('../validators/commonValidator');
const {
  createKategoriRules,
  updateKategoriRules,
} = require('../validators/categoryValidator');

const router = express.Router();

router.use(authenticate, authorizeAdmin);

router.post('/', validate(createKategoriRules), categoryController.create);

router.put('/:id', validate([idParam, ...updateKategoriRules]), categoryController.update);

router.delete('/:id', validate([idParam]), categoryController.remove);

module.exports = router;
