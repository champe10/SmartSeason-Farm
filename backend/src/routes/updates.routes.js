const express = require('express');
const { createUpdate, listUpdates } = require('../controllers/updates.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/:id/updates', authenticate, createUpdate);
router.get('/:id/updates', authenticate, listUpdates);

module.exports = router;
