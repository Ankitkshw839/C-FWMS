/**
 * Inventory Controller
 * Handles inventory management and stock tracking
 */

const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get all inventory items
 * GET /api/inventory/all
 */
const getAllInventory = async (req, res, next) => {
  try {
    const inventory = await prisma.inventory.findMany({
      orderBy: { name: 'asc' },
    });

    return successResponse(res, inventory, 'Inventory retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Add inventory item
 * POST /api/inventory/add
 */
const addInventory = async (req, res, next) => {
  try {
    const { name, stockQuantity, unit, minThreshold } = req.body;

    const inventory = await prisma.inventory.create({
      data: {
        name,
        stockQuantity,
        unit,
        minThreshold: minThreshold || 10,
        lastUpdated: new Date(),
      },
    });

    return successResponse(res, inventory, 'Inventory item added successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Update inventory item
 * PUT /api/inventory/update/:id
 */
const updateInventory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body, lastUpdated: new Date() };

    const inventory = await prisma.inventory.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    return successResponse(res, inventory, 'Inventory updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get low stock items
 * GET /api/inventory/low-stock
 */
const getLowStockItems = async (req, res, next) => {
  try {
    // Find items where stock is below minimum threshold
    const lowStockItems = await prisma.inventory.findMany({
      where: {
        stockQuantity: {
          lte: prisma.inventory.fields.minThreshold,
        },
      },
      orderBy: { stockQuantity: 'asc' },
    });

    // Manual filter since Prisma doesn't support field comparison directly
    const allItems = await prisma.inventory.findMany();
    const filtered = allItems.filter(item => item.stockQuantity <= item.minThreshold);

    return successResponse(res, filtered, 'Low stock items retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete inventory item
 * DELETE /api/inventory/delete/:id
 */
const deleteInventory = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.inventory.delete({
      where: { id: parseInt(id) },
    });

    return successResponse(res, null, 'Inventory item deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllInventory,
  addInventory,
  updateInventory,
  getLowStockItems,
  deleteInventory,
};
