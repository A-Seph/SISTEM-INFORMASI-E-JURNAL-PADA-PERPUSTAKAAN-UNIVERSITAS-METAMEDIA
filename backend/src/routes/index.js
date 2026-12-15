const express = require('express');
const authRoutes = require('./authRoutes');
const journalPublicRoutes = require('./journalPublicRoutes');
const categoryPublicRoutes = require('./categoryPublicRoutes');
const adminRoutes = require('./adminRoutes');
const adminJournalRoutes = require('./adminJournalRoutes');
const adminCategoryRoutes = require('./adminCategoryRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'REST API Sistem Informasi E-Jurnal berjalan.',
    data: { waktu: new Date().toISOString() },
  });
});

router.use('/auth', authRoutes);
router.use('/journals', journalPublicRoutes);
router.use('/categories', categoryPublicRoutes);
router.use('/journals', adminJournalRoutes);
router.use('/categories', adminCategoryRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
