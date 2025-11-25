/**
 * Meals Controller
 * Handles meal types and meal menu operations
 */

const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get all meal types
 * GET /api/meals/types
 */
const getMealTypes = async (req, res, next) => {
  try {
    const meals = await prisma.meal.findMany({
      orderBy: { id: 'asc' },
    });

    return successResponse(res, meals, 'Meal types retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get menu items for a specific meal
 * GET /api/meals/menu/:mealId
 */
const getMealMenu = async (req, res, next) => {
  try {
    const { mealId } = req.params;

    const mealWithMenu = await prisma.meal.findUnique({
      where: { id: parseInt(mealId) },
      include: {
        mealMenus: {
          include: {
            menuItem: true,
          },
        },
      },
    });

    if (!mealWithMenu) {
      return errorResponse(res, 'Meal not found', 404);
    }

    // Format response
    const response = {
      meal: {
        id: mealWithMenu.id,
        mealType: mealWithMenu.mealType,
        timeSlot: mealWithMenu.timeSlot,
      },
      menuItems: mealWithMenu.mealMenus.map(mm => mm.menuItem),
    };

    return successResponse(res, response, 'Meal menu retrieved successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMealTypes,
  getMealMenu,
};
