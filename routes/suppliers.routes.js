const express = require('express');
const suppliersController = require('../controllers/suppliers.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');

const router = express.Router();

const ALL_ROLES = ['admin', 'gudang', 'purchasing', 'manajer'];

/**
 * CRUD Suppliers
 * - Admin: CRUD
 * - Semua role: Read
 */
router.get('/', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(suppliersController.getAll.bind(suppliersController))
);

router.get('/:id', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(suppliersController.getById.bind(suppliersController))
);

router.post('/', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(suppliersController.create.bind(suppliersController))
);

router.put('/:id', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(suppliersController.update.bind(suppliersController))
);

router.delete('/:id', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(suppliersController.delete.bind(suppliersController))
);

module.exports = router;
