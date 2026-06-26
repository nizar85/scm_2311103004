const express = require('express');
const sparepartsController = require('../controllers/spareparts.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');

const router = express.Router();

const ALL_ROLES = ['admin', 'gudang', 'purchasing', 'manajer'];

/**
 * CRUD Spareparts
 * - Admin: CRUD
 * - Semua role: Read
 */
router.get('/', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(sparepartsController.getAll.bind(sparepartsController))
);

router.get('/:id', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(sparepartsController.getById.bind(sparepartsController))
);

router.post('/', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(sparepartsController.create.bind(sparepartsController))
);

router.put('/:id', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(sparepartsController.update.bind(sparepartsController))
);

router.delete('/:id', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(sparepartsController.delete.bind(sparepartsController))
);

module.exports = router;
