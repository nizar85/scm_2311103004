const usersService = require('../services/users.service');

/**
 * Controller untuk manajemen users
 */
class UsersController {
  /**
   * GET /api/users
   * Get semua users
   */
  async getAll(req, res) {
    const users = await usersService.getAllUsers();
    res.json(users);
  }

  /**
   * POST /api/users
   * Create user baru
   */
  async create(req, res) {
    const { username, password, role } = req.body;
    const result = await usersService.createUser(username, password, role);
    res.status(201).json(result);
  }

  /**
   * PUT /api/users/:id
   * Update user
   */
  async update(req, res) {
    const result = await usersService.updateUser(req.params.id, req.body);
    res.json(result);
  }

  /**
   * DELETE /api/users/:id
   * Delete user
   */
  async delete(req, res) {
    const result = await usersService.deleteUser(req.params.id);
    res.json(result);
  }
}

module.exports = new UsersController();
