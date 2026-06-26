const suppliersService = require('../services/suppliers.service');

/**
 * Controller untuk manajemen suppliers
 */
class SuppliersController {
  /**
   * GET /api/suppliers
   * Get semua suppliers
   */
  async getAll(req, res) {
    const suppliers = await suppliersService.getAllSuppliers();
    res.json(suppliers);
  }

  /**
   * GET /api/suppliers/:id
   * Get supplier by ID
   */
  async getById(req, res) {
    const supplier = await suppliersService.getSupplierById(req.params.id);
    res.json(supplier);
  }

  /**
   * POST /api/suppliers
   * Create supplier baru
   */
  async create(req, res) {
    const result = await suppliersService.createSupplier(req.body);
    res.status(201).json(result);
  }

  /**
   * PUT /api/suppliers/:id
   * Update supplier
   */
  async update(req, res) {
    const result = await suppliersService.updateSupplier(req.params.id, req.body);
    res.json(result);
  }

  /**
   * DELETE /api/suppliers/:id
   * Delete supplier
   */
  async delete(req, res) {
    const result = await suppliersService.deleteSupplier(req.params.id);
    res.json(result);
  }
}

module.exports = new SuppliersController();
