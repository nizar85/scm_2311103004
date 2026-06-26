const pool = require('../db');

/**
 * Service untuk manajemen suppliers
 */
class SuppliersService {
  /**
   * Get semua suppliers
   */
  async getAllSuppliers() {
    const [rows] = await pool.query('SELECT * FROM suppliers ORDER BY id');
    return rows;
  }

  /**
   * Get supplier by ID
   */
  async getSupplierById(id) {
    const [rows] = await pool.query('SELECT * FROM suppliers WHERE id = ?', [id]);
    return rows[0] || {};
  }

  /**
   * Create supplier baru
   */
  async createSupplier(data) {
    const { nama, kontak } = data;
    if (!nama) {
      throw new Error('Nama supplier wajib diisi');
    }

    const [result] = await pool.execute(
      'INSERT INTO suppliers (nama, kontak) VALUES (?,?)',
      [nama, kontak ?? null]
    );

    return { id: result.insertId, message: 'Data berhasil ditambahkan' };
  }

  /**
   * Update supplier
   */
  async updateSupplier(id, updates) {
    const [existing] = await pool.query('SELECT * FROM suppliers WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new Error('Data tidak ditemukan');
    }

    const old = existing[0];
    const nama = updates.nama !== undefined ? updates.nama : old.nama;
    const kontak = updates.kontak !== undefined ? updates.kontak : old.kontak;

    await pool.execute(
      'UPDATE suppliers SET nama=?, kontak=? WHERE id=?',
      [nama, kontak, id]
    );

    return { success: true, message: 'Data berhasil diperbarui' };
  }

  /**
   * Delete supplier
   */
  async deleteSupplier(id) {
    const [existing] = await pool.query('SELECT * FROM suppliers WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new Error('Data tidak ditemukan');
    }
    await pool.execute('DELETE FROM suppliers WHERE id = ?', [id]);  
    return { success: true, message: 'Data berhasil dihapus' };
  }
}

module.exports = new SuppliersService();
