const pool = require('../db');

/**
 * Service untuk manajemen warehouses
 */
class WarehousesService {
  /**
   * Get semua warehouses
   */
  async getAllWarehouses() {
    const [rows] = await pool.query('SELECT * FROM warehouses ORDER BY id');
    return rows;
  }

  /**
   * Get warehouse by ID
   */
  async getWarehouseById(id) {
    const [rows] = await pool.query('SELECT * FROM warehouses WHERE id = ?', [id]);
    return rows[0] || {};
  }

  /**
   * Create warehouse baru
   */
  async createWarehouse(data) {
    const { nama, lokasi } = data;
    if (!nama) {
      throw new Error('Nama gudang wajib diisi');
    }

    const [result] = await pool.execute(
      'INSERT INTO warehouses (nama, lokasi) VALUES (?,?)',
      [nama, lokasi ?? null]
    );

    return { id: result.insertId, message: 'Data berhasil ditambahkan' };
  }

  /**
   * Update warehouse
   */
  async updateWarehouse(id, updates) {
    const [existing] = await pool.query('SELECT * FROM warehouses WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new Error('Data tidak ditemukan');
    }

    const old = existing[0];
    const nama = updates.nama !== undefined ? updates.nama : old.nama;
    const lokasi = updates.lokasi !== undefined ? updates.lokasi : old.lokasi;

    await pool.execute(
      'UPDATE warehouses SET nama=?, lokasi=? WHERE id=?',
      [nama, lokasi, id]
    );

    return { success: true, message: 'Data berhasil diperbarui' };
  }

  /**
   * Delete warehouse
   */
  async deleteWarehouse(id) {
    const [existing] = await pool.query('SELECT * FROM warehouses WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new Error('Data tidak ditemukan');
    }
    await pool.execute('DELETE FROM warehouses WHERE id = ?', [id]);
    return { success: true, message: 'Data berhasil dihapus' };
  }
}

module.exports = new WarehousesService();
