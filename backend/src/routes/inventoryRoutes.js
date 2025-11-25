/**
 * Inventory Routes
 * /api/inventory
 */

const express = require('express');
const router = express.Router();
const {
  getAllInventory,
  addInventory,
  updateInventory,
  getLowStockItems,
  deleteInventory,
} = require('../controllers/inventoryController');
const { validate, addInventorySchema, updateInventorySchema } = require('../utils/validation');
const { authenticate, isAdmin } = require('../middleware/auth');

// GET /api/inventory/all - Get all inventory
router.get('/all', authenticate, getAllInventory);

// GET /api/inventory/low-stock - Get low stock items
router.get('/low-stock', authenticate, getLowStockItems);

// POST /api/inventory/add - Add inventory item (Admin only)
router.post('/add', authenticate, isAdmin, validate(addInventorySchema), addInventory);

// PUT /api/inventory/update/:id - Update inventory (Admin only)
router.put('/update/:id', authenticate, isAdmin, validate(updateInventorySchema), updateInventory);

// DELETE /api/inventory/delete/:id - Delete inventory (Admin only)
router.delete('/delete/:id', authenticate, isAdmin, deleteInventory);

module.exports = router;
