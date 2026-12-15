const express = require('express');
const authenticate = require('../middlewares/authenticate');
const authorizeAdmin = require('../middlewares/authorizeAdmin');
const validate = require('../middlewares/validate');
const journalController = require('../controllers/journalController');
const documentController = require('../controllers/documentController');
const { uploadDokumen, uploadCover } = require('../middlewares/upload');
const {
  idParam,
  dokumenIdParam,
} = require('../validators/commonValidator');
const {
  createJurnalRules,
  updateJurnalRules,
  documentUploadRules,
} = require('../validators/journalValidator');

const router = express.Router();

router.use(authenticate, authorizeAdmin);

router.post('/', validate(createJurnalRules), journalController.create);

router.put(
  '/:id',
  validate([idParam, ...updateJurnalRules]),
  journalController.update
);

router.post(
  '/:id/cover',
  validate([idParam]),
  uploadCover,
  journalController.uploadCover
);

router.delete('/:id', validate([idParam]), journalController.remove);

router.post(
  '/:id/document',
  validate([idParam]),
  uploadDokumen,
  validate(documentUploadRules),
  documentController.upload
);

router.post(
  '/:id/cover',
  validate([idParam]),
  uploadCover,
  journalController.uploadCover
);

router.delete(
  '/:id/document/:docId',
  validate([idParam, dokumenIdParam]),
  documentController.remove
);

module.exports = router;
