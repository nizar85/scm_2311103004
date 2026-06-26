const pool = require('../db');
const inventoryService = require('../services/inventory.service');

/**
 * Controller untuk laporan
 */
class ReportsController {
  /**
   * GET /api/reports/critical
   * Laporan stok kritis
   */
  async criticalStock(req, res) {
    const result = await inventoryService.criticalStock();
    res.json(result);
  }

  /**
   * GET /api/movements
   * Riwayat pergerakan stok
   */
  async movements(req, res) {
    const [rows] = await pool.query(
      'SELECT * FROM stock_movements ORDER BY id DESC LIMIT 200'
    );
    res.json(rows);
  }
}

module.exports = new ReportsController();
