const express = require('express');
const usersController = require('../controllers/users.controller');
const { requireAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');

const router = express.Router();

/**
 * CRUD Users (Admin Only)
 */
router.get('/', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(usersController.getAll.bind(usersController))
);

router.post('/', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(usersController.create.bind(usersController))
);

router.put('/:id', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(usersController.update.bind(usersController))
);

router.delete('/:id', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(usersController.delete.bind(usersController))
);

module.exports = router;
