const express = require('express');
const reportsController = require('../controllers/reports.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');

const router = express.Router();

const ALL_ROLES = ['admin', 'gudang', 'purchasing', 'manajer'];

/**
 * Reports Routes
 * - Semua role: Read
 */
router.get('/critical', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(reportsController.criticalStock.bind(reportsController))
);

router.get('/movements', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(reportsController.movements.bind(reportsController))
);

module.exports = router;
