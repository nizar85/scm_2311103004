const express = require('express');
const purchaseOrdersController = require('../controllers/purchase-orders.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');

const router = express.Router();

const ALL_ROLES = ['admin', 'gudang', 'purchasing', 'manajer'];

/**
 * Purchase Orders
 * - Purchasing: Create
 * - Purchasing & Gudang: Receive
 * - Semua role: Read
 */
router.get('/', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(purchaseOrdersController.getAll.bind(purchaseOrdersController))
);

router.post('/', 
  requireAuth, 
  requireRole(['purchasing']), 
  asyncHandler(purchaseOrdersController.create.bind(purchaseOrdersController))
);

router.post('/:id/receive', 
  requireAuth, 
  requireRole(['purchasing', 'gudang']), 
  asyncHandler(purchaseOrdersController.receive.bind(purchaseOrdersController))
);

module.exports = router;
