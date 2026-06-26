const pool = require('../db');

/**
 * Service untuk manajemen purchase orders
 */
class PurchaseOrdersService {
  /**
   * Get semua purchase orders dengan items
   */
  async getAllPurchaseOrders() {
    const [pos] = await pool.query('SELECT * FROM purchase_orders ORDER BY id DESC');
    
    for (const po of pos) {
      const [items] = await pool.execute(
        'SELECT * FROM po_items WHERE po_id = ?',
        [po.id]
      );
      po.items = items;
    }
    
    return pos;
  }

  /**
   * Create purchase order baru dengan items
   */
  async createPurchaseOrder(data) {
    const { supplier_id, warehouse_id, items } = data;
  
    if (!supplier_id || !warehouse_id || !Array.isArray(items) || items.length === 0) {
      throw new Error('supplier_id, warehouse_id, dan items wajib diisi');
    }
  
    // Cek supplier exist
    const [supplier] = await pool.execute('SELECT id FROM suppliers WHERE id = ?', [supplier_id]);
    if (supplier.length === 0) {
      throw new Error(`Supplier dengan ID ${supplier_id} tidak ditemukan atau sudah dihapus`);
    }
  
    // Cek warehouse exist
    const [warehouse] = await pool.execute('SELECT id FROM warehouses WHERE id = ?', [warehouse_id]);
    if (warehouse.length === 0) {
      throw new Error(`Gudang dengan ID ${warehouse_id} tidak ditemukan atau sudah dihapus`);
    }
  
    // Cek semua sparepart exist
    for (const item of items) {
      const [sp] = await pool.execute('SELECT id FROM spareparts WHERE id = ?', [item.sparepart_id]);
      if (sp.length === 0) {
        throw new Error(`Sparepart dengan ID ${item.sparepart_id} tidak ditemukan atau sudah dihapus`);
      }
    }
  
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
  
      const [po] = await conn.execute(
        "INSERT INTO purchase_orders (supplier_id, warehouse_id, status) VALUES (?, ?, 'PENDING')",
        [supplier_id, warehouse_id]
      );
      const poId = po.insertId;
  
      for (const item of items) {
        await conn.execute(
          'INSERT INTO po_items (po_id, sparepart_id, qty) VALUES (?, ?, ?)',
          [poId, item.sparepart_id, item.qty]
        );
      }
  
      await conn.commit();
      return { id: poId, status: 'PENDING' };
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }
}

module.exports = new PurchaseOrdersService();
