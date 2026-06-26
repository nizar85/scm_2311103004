const express = require('express');
const authController = require('../controllers/auth.controller');
const asyncHandler = require('../utils/async-handler');

const router = express.Router();

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', asyncHandler(authController.login.bind(authController)));

module.exports = router;
