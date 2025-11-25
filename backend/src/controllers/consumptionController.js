/**
 * Consumption Controller
 * Handles daily food consumption tracking
 */

const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Add daily consumption
 * POST /api/consumption/add
 */
const addConsumption = async (req, res, next) => {
  try {
    const { prepId, studentsServed, quantityConsumed, date } = req.body;

    // Verify preparation exists
    const preparation = await prisma.dailyPreparation.findUnique({
      where: { id: prepId },
    });

    if (!preparation) {
      return errorResponse(res, 'Preparation record not found', 404);
    }

    // Check if quantity consumed exceeds prepared
    if (quantityConsumed > preparation.quantityPrepared) {
      return errorResponse(res, 'Quantity consumed cannot exceed quantity prepared', 400);
    }

    // Parse date correctly to avoid timezone issues - use UTC
    const consumptionDate = new Date(date + 'T00:00:00.000Z');

    const consumption = await prisma.dailyConsumption.create({
      data: {
        prepId,
        studentsServed: parseInt(studentsServed),
        quantityConsumed: parseFloat(quantityConsumed),
        date: consumptionDate,
      },
      include: {
        preparation: {
          include: {
            meal: true,
          },
        },
      },
    });

    return successResponse(res, consumption, 'Consumption added successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get consumptions by date
 * GET /api/consumption/by-date?date=YYYY-MM-DD
 */
const getConsumptionsByDate = async (req, res, next) => {
  try {
    const { date } = req.query;

    if (!date) {
      return errorResponse(res, 'Date parameter is required', 400);
    }

    // Use UTC to prevent timezone issues
    const searchDate = new Date(date + 'T00:00:00.000Z');
    
    const nextDay = new Date(searchDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const consumptions = await prisma.dailyConsumption.findMany({
      where: {
        date: {
          gte: searchDate,
          lt: nextDay
        }
      },
      include: {
        preparation: {
          include: {
            meal: true,
          },
        },
      },
      orderBy: { id: 'asc' },
    });

    return successResponse(res, consumptions, 'Consumptions retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete consumption
 * DELETE /api/consumption/delete/:id
 */
const deleteConsumption = async (req, res, next) => {
  try {
    const { id } = req.params;

    const consumption = await prisma.dailyConsumption.findUnique({
      where: { id: parseInt(id) },
    });

    if (!consumption) {
      return errorResponse(res, 'Consumption record not found', 404);
    }

    await prisma.dailyConsumption.delete({
      where: { id: parseInt(id) },
    });

    return successResponse(res, null, 'Consumption deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addConsumption,
  getConsumptionsByDate,
  deleteConsumption,
};
