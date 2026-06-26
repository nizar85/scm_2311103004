const authService = require('../services/auth.service');

/**
 * Controller untuk autentikasi
 */
class AuthController {
  /**
   * POST /api/auth/login
   * Login user
   */
  async login(req, res) {
    const { username, password } = req.body;
    const result = await authService.login(username, password);
    res.json(result);
  }
}

module.exports = new AuthController();
