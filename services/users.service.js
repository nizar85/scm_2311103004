const bcrypt = require('bcryptjs');
const pool = require('../db');

/**
 * Service untuk manajemen users
 */
class UsersService {
  /**
   * Get semua users
   */
  async getAllUsers() {
    const [rows] = await pool.query(
      'SELECT id, username, role, created_at FROM users ORDER BY id'
    );
    return rows;
  }

  /**
   * Create user baru
   */
  async createUser(username, password, role) {
    if (!username || !password || !role) {
      throw new Error('Username, password, dan role wajib diisi');
    }

    if (role !== 'admin' && role !== 'puchasing'  && role !== 'gudang' && role !== 'manajer') {
      throw new Error('Role harus admin, puchasing, gudang, ataupun manajer ');
    }

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      'INSERT INTO users (username, password, role) VALUES (?,?,?)',
      [username, hashed, role]
    );

    return { id: result.insertId };
  }

  /**
   * Update user
   */
  async updateUser(id, updates) {
    const [existing] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new Error('User tidak ditemukan');
    }

    const old = existing[0];
    const role = updates.role !== undefined ? updates.role : old.role;
    let hashed = old.password;

    if (updates.password) {
      hashed = await bcrypt.hash(updates.password, 10);
    }

    await pool.execute(
      'UPDATE users SET password = ?, role = ? WHERE id = ?',
      [hashed, role, id]
    );

    return { success: true };
  }

  /**
   * Delete user
   */
  async deleteUser(id) {
    await pool.execute('DELETE FROM users WHERE id = ?', [id]);
    return { success: true };
  }
}

module.exports = new UsersService();
