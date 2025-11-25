/**
 * Waste Controller
 * Handles waste logging and tracking
 */

const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Add waste log
 * POST /api/waste/add
 * Automatically calculates waste percentage
 */
const addWaste = async (req, res, next) => {
  try {
    const { prepId, leftoverQuantity, date, notes } = req.body;

    // Get preparation record
    const preparation = await prisma.dailyPreparation.findUnique({
      where: { id: prepId },
    });

    if (!preparation) {
      return errorResponse(res, 'Preparation record not found', 404);
    }

    // Calculate waste percentage
    const wastePercent = (leftoverQuantity / preparation.quantityPrepared) * 100;

    // Validate leftover doesn't exceed prepared
    if (leftoverQuantity > preparation.quantityPrepared) {
      return errorResponse(res, 'Leftover quantity cannot exceed prepared quantity', 400);
    }

    // Parse date correctly to avoid timezone issues - use UTC
    const wasteDate = new Date(date + 'T00:00:00.000Z');

    const waste = await prisma.wasteLog.create({
      data: {
        prepId,
        leftoverQuantity: parseFloat(leftoverQuantity),
        wastePercent: parseFloat(wastePercent.toFixed(2)),
        date: wasteDate,
        notes,
      },
      include: {
        preparation: {
          include: {
            meal: true,
          },
        },
      },
    });

    return successResponse(res, waste, 'Waste logged successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get waste logs by date
 * GET /api/waste/by-date?date=YYYY-MM-DD
 */
const getWasteByDate = async (req, res, next) => {
  try {
    const { date } = req.query;

    if (!date) {
      return errorResponse(res, 'Date parameter is required', 400);
    }

    // Use UTC to prevent timezone issues
    const searchDate = new Date(date + 'T00:00:00.000Z');
    
    const nextDay = new Date(searchDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const wastes = await prisma.wasteLog.findMany({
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

    return successResponse(res, wastes, 'Waste logs retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get waste summary
 * GET /api/waste/summary?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 */
const getWasteSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    // Default to last 7 days if not provided
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);

    const wastes = await prisma.wasteLog.findMany({
      where: {
        date: {
          gte: start,
          lte: end,
        },
      },
      include: {
        preparation: {
          include: {
            meal: true,
          },
        },
      },
    });

    // Calculate summary statistics
    const totalWaste = wastes.reduce((sum, w) => sum + w.leftoverQuantity, 0);
    const avgWastePercent = wastes.length > 0 
      ? wastes.reduce((sum, w) => sum + w.wastePercent, 0) / wastes.length 
      : 0;

    const summary = {
      period: {
        startDate: start.toISOString().split('T')[0],
        endDate: end.toISOString().split('T')[0],
      },
      totalWaste: parseFloat(totalWaste.toFixed(2)),
      averageWastePercent: parseFloat(avgWastePercent.toFixed(2)),
      totalRecords: wastes.length,
      wastes,
    };

    return successResponse(res, summary, 'Waste summary retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete waste log
 * DELETE /api/waste/delete/:id
 */
const deleteWaste = async (req, res, next) => {
  try {
    const { id } = req.params;

    const waste = await prisma.wasteLog.findUnique({
      where: { id: parseInt(id) },
    });

    if (!waste) {
      return errorResponse(res, 'Waste record not found', 404);
    }

    await prisma.wasteLog.delete({
      where: { id: parseInt(id) },
    });

    return successResponse(res, null, 'Waste deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addWaste,
  getWasteByDate,
  getWasteSummary,
  deleteWaste,
};
