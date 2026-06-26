const express = require('express');
const authRoutes = require('./auth.routes');
const usersRoutes = require('./users.routes');
const sparepartsRoutes = require('./spareparts.routes');
const suppliersRoutes = require('./suppliers.routes');
const warehousesRoutes = require('./warehouses.routes');
const purchaseOrdersRoutes = require('./purchase-orders.routes');
const inventoryRoutes = require('./inventory.routes');
const reportsRoutes = require('./reports.routes');

const router = express.Router();

/**
 * Mount semua routes
 */
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/spareparts', sparepartsRoutes);
router.use('/suppliers', suppliersRoutes);
router.use('/warehouses', warehousesRoutes);
router.use('/purchase-orders', purchaseOrdersRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/reports', reportsRoutes);

// Endpoint untuk movements (bagian dari reports)
const reportsController = require('../controllers/reports.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');

const ALL_ROLES = ['admin', 'gudang', 'purchasing', 'manajer'];
router.get('/movements', 
  requireAuth, 
  requireRole(ALL_ROLES), 
  asyncHandler(reportsController.movements.bind(reportsController))
);

module.exports = router;
