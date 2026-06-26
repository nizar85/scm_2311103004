const express = require('express');
const warehousesController = require('../controllers/warehouses.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');

const router = express.Router();

const ALL_ROLES = ['admin', 'gudang', 'purchasing', 'manajer'];

/**
 * CRUD Warehouses
 * - Admin: CRUD
 * - Semua role: Read
 */
router.get('/', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(warehousesController.getAll.bind(warehousesController))
);

router.get('/:id', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(warehousesController.getById.bind(warehousesController))
);

router.post('/', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(warehousesController.create.bind(warehousesController))
);

router.put('/:id', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(warehousesController.update.bind(warehousesController))
);

router.delete('/:id', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(warehousesController.delete.bind(warehousesController))
);

module.exports = router;
