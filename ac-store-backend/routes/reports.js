const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');
const { requireAdmin } = require('../middleware/authMiddleware');

router.get('/purchase-history', requireAdmin, reportsController.getPurchaseHistory);

router.get('/purchase-history/pdf', requireAdmin, reportsController.getPurchaseHistoryPdf);

module.exports = router;
