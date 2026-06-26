const warehousesService = require('../services/warehouses.service');

/**
 * Controller untuk manajemen warehouses
 */
class WarehousesController {
  /**
   * GET /api/warehouses
   * Get semua warehouses
   */
  async getAll(req, res) {
    const warehouses = await warehousesService.getAllWarehouses();
    res.json(warehouses);
  }

  /**
   * GET /api/warehouses/:id
   * Get warehouse by ID
   */
  async getById(req, res) {
    const warehouse = await warehousesService.getWarehouseById(req.params.id);
    res.json(warehouse);
  }

  /**
   * POST /api/warehouses
   * Create warehouse baru
   */
  async create(req, res) {
    const result = await warehousesService.createWarehouse(req.body);
    res.status(201).json(result);
  }

  /**
   * PUT /api/warehouses/:id
   * Update warehouse
   */
  async update(req, res) {
    const result = await warehousesService.updateWarehouse(req.params.id, req.body);
    res.json(result);
  }

  /**
   * DELETE /api/warehouses/:id
   * Delete warehouse
   */
  async delete(req, res) {
    const result = await warehousesService.deleteWarehouse(req.params.id);
    res.json(result);
  }
}

module.exports = new WarehousesController();
