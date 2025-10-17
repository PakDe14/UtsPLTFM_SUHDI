const express = require('express');
const router = express.Router();
const userController = require('../Controllers/user');
const { protect } = require('../middleware/auth');

// Login
router.post('/login', userController.login);

// Register
router.post('/', userController.post);

// Get all (harus login)
router.get('/', protect, userController.get);

// Update & Delete (harus login)
router.put('/:id', protect, userController.put);
router.delete('/:id', protect, userController.destroy);

module.exports = router;
