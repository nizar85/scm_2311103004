const pool = require('../db');

/**
 * Service untuk manajemen spareparts
 */
class SparepartsService {
  /**
   * Get semua spareparts
   */
  async getAllSpareparts() {
    const [rows] = await pool.query('SELECT * FROM spareparts ORDER BY id');
    return rows;
  }

  /**
   * Get sparepart by ID
   */
  async getSparepartById(id) {
    const [rows] = await pool.query('SELECT * FROM spareparts WHERE id = ?', [id]);
    return rows[0] || {};
  }

  /**
   * Create sparepart baru
   */
  async createSparepart(data) {
    const { nama, jenis, harga, min_stock } = data;
    if (!nama) {
      throw new Error('Nama sparepart wajib diisi');
    }

    const [result] = await pool.execute(
      'INSERT INTO spareparts (nama, jenis, harga, min_stock) VALUES (?,?,?,?)',
      [nama, jenis ?? null, harga ?? 0, min_stock ?? 0]
    );

    return { id: result.insertId, message: 'Data berhasil ditambahkan' };
  }

  /**
   * Update sparepart
   */
  async updateSparepart(id, updates) {
    const [existing] = await pool.query('SELECT * FROM spareparts WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new Error('Data tidak ditemukan');
    }

    const old = existing[0];
    const nama = updates.nama !== undefined ? updates.nama : old.nama;
    const jenis = updates.jenis !== undefined ? updates.jenis : old.jenis;
    const harga = updates.harga !== undefined ? updates.harga : old.harga;
    const min_stock = updates.min_stock !== undefined ? updates.min_stock : old.min_stock;

    await pool.execute(
      'UPDATE spareparts SET nama=?, jenis=?, harga=?, min_stock=? WHERE id=?',
      [nama, jenis, harga, min_stock, id]
    );

    return { success: true, message: 'Data berhasil diperbarui' };
  }

  /**
   * Delete sparepart
   */
  async deleteSparepart(id) {
    const [existing] = await pool.query('SELECT * FROM spareparts WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new Error('Data tidak ditemukan');
    }

    await pool.execute('DELETE FROM spareparts WHERE id = ?', [id]);

    return { success: true, message: 'Data berhasil dihapus' };
  }
}

module.exports = new SparepartsService();
