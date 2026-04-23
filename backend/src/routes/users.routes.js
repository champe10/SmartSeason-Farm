const express = require('express');
const {
  listUsers,
  createUser,
  updateMe,
  updateUser,
  deleteUser,
} = require('../controllers/users.controller');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// Own profile — must be registered before /:id to avoid conflict
router.put('/me', authenticate, updateMe);

// Agent management — admin only
router.get('/', authenticate, requireRole('admin'), listUsers);
router.post('/', authenticate, requireRole('admin'), createUser);
router.put('/:id', authenticate, requireRole('admin'), updateUser);
router.delete('/:id', authenticate, requireRole('admin'), deleteUser);

module.exports = router;
