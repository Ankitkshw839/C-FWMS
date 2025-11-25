/**
 * Preparation Controller
 * Handles daily food preparation tracking
 */

const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Add daily preparation
 * POST /api/preparation/add
 */
const addPreparation = async (req, res, next) => {
  try {
    const { mealId, itemName, date, quantityPrepared, unit } = req.body;

    // Parse date correctly to avoid timezone issues
    // Use UTC to prevent date shifting
    const prepDate = new Date(date + 'T00:00:00.000Z');

    const preparation = await prisma.dailyPreparation.create({
      data: {
        mealId,
        itemName,
        date: prepDate,
        quantityPrepared: parseFloat(quantityPrepared),
        unit,
      },
      include: {
        meal: true,
      },
    });

    return successResponse(res, preparation, 'Preparation added successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get preparations by date
 * GET /api/preparation/by-date?date=YYYY-MM-DD
 */
const getPreparationsByDate = async (req, res, next) => {
  try {
    const { date } = req.query;

    if (!date) {
      return errorResponse(res, 'Date parameter is required', 400);
    }

    // Use UTC to prevent timezone issues
    const searchDate = new Date(date + 'T00:00:00.000Z');
    
    const nextDay = new Date(searchDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const preparations = await prisma.dailyPreparation.findMany({
      where: {
        date: {
          gte: searchDate,
          lt: nextDay
        }
      },
      include: {
        meal: true,
        consumptions: true,
        wastes: true,
      },
      orderBy: { mealId: 'asc' },
    });

    return successResponse(res, preparations, 'Preparations retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get preparation by ID
 * GET /api/preparation/:id
 */
const getPreparationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const preparation = await prisma.dailyPreparation.findUnique({
      where: { id: parseInt(id) },
      include: {
        meal: true,
        consumptions: true,
        wastes: true,
      },
    });

    if (!preparation) {
      return errorResponse(res, 'Preparation not found', 404);
    }

    return successResponse(res, preparation, 'Preparation retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete preparation
 * DELETE /api/preparation/delete/:id
 */
const deletePreparation = async (req, res, next) => {
  try {
    const { id } = req.params;

    const preparation = await prisma.dailyPreparation.findUnique({
      where: { id: parseInt(id) },
    });

    if (!preparation) {
      return errorResponse(res, 'Preparation not found', 404);
    }

    await prisma.dailyPreparation.delete({
      where: { id: parseInt(id) },
    });

    return successResponse(res, null, 'Preparation deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addPreparation,
  getPreparationsByDate,
  getPreparationById,
  deletePreparation,
};
