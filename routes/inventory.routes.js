const express = require('express');
const inventoryController = require('../controllers/inventory.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');

const router = express.Router();

const ALL_ROLES = ['admin', 'gudang', 'purchasing', 'manajer'];

/**
 * Inventory Routes
 * - Semua role: Read
 * - Gudang: Stock out, Transfer
 */
router.get('/', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(inventoryController.getInventory.bind(inventoryController))
);

router.post('/out', 
  requireAuth, 
  requireRole(['gudang']), 
  asyncHandler(inventoryController.stockOut.bind(inventoryController))
);

router.post('/transfer', 
  requireAuth, 
  requireRole(['gudang']), 
  asyncHandler(inventoryController.transfer.bind(inventoryController))
);

module.exports = router;
