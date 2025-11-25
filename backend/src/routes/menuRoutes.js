/**
 * Menu Routes
 * /api/menu
 */

const express = require('express');
const router = express.Router();
const {
  getAllMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require('../controllers/menuController');
const { validate, createMenuItemSchema, updateMenuItemSchema } = require('../utils/validation');
const { authenticate, isAdmin } = require('../middleware/auth');

// GET /api/menu/all - Get all menu items
router.get('/all', authenticate, getAllMenuItems);

// POST /api/menu/create - Create menu item (Admin only)
router.post('/create', authenticate, isAdmin, validate(createMenuItemSchema), createMenuItem);

// PUT /api/menu/update/:id - Update menu item (Admin only)
router.put('/update/:id', authenticate, isAdmin, validate(updateMenuItemSchema), updateMenuItem);

// DELETE /api/menu/delete/:id - Delete menu item (Admin only)
router.delete('/delete/:id', authenticate, isAdmin, deleteMenuItem);

module.exports = router;
