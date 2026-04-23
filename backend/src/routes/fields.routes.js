const express = require('express');
const {
  listFields,
  getField,
  createField,
  updateField,
  deleteField,
  assignField,
} = require('../controllers/fields.controller');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, listFields);
router.post('/', authenticate, requireRole('admin'), createField);
router.get('/:id', authenticate, getField);
router.put('/:id', authenticate, requireRole('admin'), updateField);
router.delete('/:id', authenticate, requireRole('admin'), deleteField);
router.put('/:id/assign', authenticate, requireRole('admin'), assignField);

module.exports = router;
