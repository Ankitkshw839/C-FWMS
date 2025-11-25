/**
 * Menu Controller
 * Handles menu item CRUD operations
 */

const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get all menu items
 * GET /api/menu/all
 */
const getAllMenuItems = async (req, res, next) => {
  try {
    const menuItems = await prisma.menuItem.findMany({
      orderBy: { category: 'asc' },
    });

    return successResponse(res, menuItems, 'Menu items retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Create menu item
 * POST /api/menu/create
 */
const createMenuItem = async (req, res, next) => {
  try {
    const { itemName, category, calories } = req.body;

    const menuItem = await prisma.menuItem.create({
      data: {
        itemName,
        category,
        calories,
      },
    });

    return successResponse(res, menuItem, 'Menu item created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Update menu item
 * PUT /api/menu/update/:id
 */
const updateMenuItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const menuItem = await prisma.menuItem.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    return successResponse(res, menuItem, 'Menu item updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete menu item
 * DELETE /api/menu/delete/:id
 */
const deleteMenuItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.menuItem.delete({
      where: { id: parseInt(id) },
    });

    return successResponse(res, null, 'Menu item deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
