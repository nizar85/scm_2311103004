const sparepartsService = require('../services/spareparts.service');

/**
 * Controller untuk manajemen spareparts
 */
class SparepartsController {
  /**
   * GET /api/spareparts
   * Get semua spareparts
   */
  async getAll(req, res) {
    const spareparts = await sparepartsService.getAllSpareparts();
    res.json(spareparts);
  }

  /**
   * GET /api/spareparts/:id
   * Get sparepart by ID
   */
  async getById(req, res) {
    const sparepart = await sparepartsService.getSparepartById(req.params.id);
    res.json(sparepart);
  }

  /**
   * POST /api/spareparts
   * Create sparepart baru
   */
  async create(req, res) {
    const result = await sparepartsService.createSparepart(req.body);
    res.status(201).json(result);
  }

  /**
   * PUT /api/spareparts/:id
   * Update sparepart
   */
  async update(req, res) {
    const result = await sparepartsService.updateSparepart(req.params.id, req.body);
    res.json(result);
  }

  /**
   * DELETE /api/spareparts/:id
   * Delete sparepart
   */
  async delete(req, res) {
    const result = await sparepartsService.deleteSparepart(req.params.id);
    res.json(result);
  }
}

module.exports = new SparepartsController();
