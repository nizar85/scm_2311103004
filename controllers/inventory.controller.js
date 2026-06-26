const pool = require('../db');
const inventoryService = require('../services/inventory.service');

/**
 * Controller untuk manajemen inventory
 */
class InventoryController {
  /**
   * GET /api/inventory
   * Get inventory dengan filter optional
   */
  async getInventory(req, res) {
    const { warehouse_id, sparepart_id } = req.query;
  
    // Cek apakah warehouse_id yang dikirim itu exist di database
    if (warehouse_id) {
      const [warehouse] = await pool.execute(
        'SELECT id FROM warehouses WHERE id = ?',
        [warehouse_id]
      );
      if (warehouse.length === 0) {
        return res.status(404).json({ message: `Gudang dengan ID ${warehouse_id} tidak ditemukan` });
      }
    }
  
    let sql = `
      SELECT i.sparepart_id, s.nama AS sparepart, i.warehouse_id, w.nama AS gudang, i.qty
      FROM inventory i
      JOIN spareparts s ON s.id = i.sparepart_id
      JOIN warehouses w ON w.id = i.warehouse_id
      WHERE 1=1`;
  
    const args = [];
    if (warehouse_id) {
      sql += ' AND i.warehouse_id = ?';
      args.push(warehouse_id);
    }
    if (sparepart_id) {
      sql += ' AND i.sparepart_id = ?';
      args.push(sparepart_id);
    }
    sql += ' ORDER BY i.sparepart_id, i.warehouse_id';
  
    const [rows] = await pool.execute(sql, args);
  
    // Gudang exist tapi belum ada stok sama sekali
    if (rows.length === 0) {
      return res.json({ message: 'Gudang ini belum memiliki stok', data: [] });
    }
  
    res.json(rows);
  }

  /**
   * POST /api/inventory/out
   * Barang keluar dari gudang
   */
  async stockOut(req, res) {
    const { sparepart_id, warehouse_id, qty } = req.body;
    const result = await inventoryService.stockOut(
      Number(sparepart_id),
      Number(warehouse_id),
      Number(qty)
    );
    res.json(result);
  }

  /**
   * POST /api/inventory/transfer
   * Mutasi antar gudang
   */
  async transfer(req, res) {
    const { from_warehouse_id, to_warehouse_id, items } = req.body;
  
    // Validasi input dasar
    if (!from_warehouse_id || !to_warehouse_id || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'from_warehouse_id, to_warehouse_id, dan items wajib diisi' });
    }
  
    if (Number(from_warehouse_id) === Number(to_warehouse_id)) {
      return res.status(400).json({ message: 'Gudang asal dan tujuan tidak boleh sama' });
    }
  
    const stokTidakCukup = [];
    const stokTersedia = [];
  
    for (const item of items) {
      // Cek sparepart exist di master data dulu
      const [spData] = await pool.execute(
        'SELECT id, nama FROM spareparts WHERE id = ?',
        [item.sparepart_id]
      );
  
      if (spData.length === 0) {
        stokTidakCukup.push({
          sparepart_id: item.sparepart_id,
          nama: `Sparepart ID ${item.sparepart_id}`,
          tersedia: 0,
          diminta: item.qty,
          keterangan: 'Sparepart tidak ditemukan di sistem'
        });
        continue; // lanjut ke item berikutnya, jangan stop
      }
  
      const nama = spData[0].nama;
  
      // Cek stok di gudang asal
      const [rows] = await pool.execute(
        'SELECT qty FROM inventory WHERE sparepart_id = ? AND warehouse_id = ?',
        [item.sparepart_id, from_warehouse_id]
      );
  
      const stok = rows.length ? Number(rows[0].qty) : 0;
  
      if (stok === 0) {
        stokTidakCukup.push({
          sparepart_id: item.sparepart_id,
          nama,
          tersedia: 0,
          diminta: item.qty,
          keterangan: 'Barang tidak tersedia di gudang asal'
        });
      } else if (stok < item.qty) {
        stokTidakCukup.push({
          sparepart_id: item.sparepart_id,
          nama,
          tersedia: stok,
          diminta: item.qty,
          keterangan: 'Stok tidak mencukupi'
        });
      } else {
        stokTersedia.push({
          sparepart_id: item.sparepart_id,
          nama,
          tersedia: stok,
          diminta: item.qty
        });
      }
    }
  
    // Kalau ada yang tidak cukup, stop semua dan kasih detail
    if (stokTidakCukup.length > 0) {
      return res.status(400).json({
        message: 'Beberapa barang tidak memiliki stok yang cukup',
        stok_tidak_cukup: stokTidakCukup,
        stok_tersedia: stokTersedia
      });
    }
  
    // Semua stok cukup, eksekusi transfer satu per satu
    const hasil = [];
    for (const item of items) {
      const result = await inventoryService.transfer(
        Number(item.sparepart_id),
        Number(from_warehouse_id),
        Number(to_warehouse_id),
        Number(item.qty)
      );
      hasil.push(result);
    }
  
    res.json({ message: 'Mutasi berhasil', hasil });
  }
}

module.exports = new InventoryController();
