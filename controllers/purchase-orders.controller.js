const purchaseOrdersService = require('../services/purchase-orders.service');
const inventoryService = require('../services/inventory.service');

/**
 * Controller untuk manajemen purchase orders
 */
class PurchaseOrdersController {
  /**
   * GET /api/purchase-orders
   * Get semua purchase orders
   */
  async getAll(req, res) {
    const orders = await purchaseOrdersService.getAllPurchaseOrders();
    res.json(orders);
  }

  /**
   * POST /api/purchase-orders
   * Create purchase order baru
   */
  async create(req, res) {
    const result = await purchaseOrdersService.createPurchaseOrder(req.body);
    res.status(201).json(result);
  }

  /**
   * POST /api/purchase-orders/:id/receive
   * Terima barang dari purchase order
   */
  async receive(req, res) {
    const result = await inventoryService.receiveGoods(Number(req.params.id));
    res.json(result);
  }
}

module.exports = new PurchaseOrdersController();
