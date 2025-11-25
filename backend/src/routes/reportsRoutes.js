/**
 * Reports Routes
 * /api/reports
 */

const express = require('express');
const router = express.Router();
const {
  getDailyDashboard,
  getTopWastedItems,
  getMonthlyWaste,
  predictDemand,
  getHistory7Days,
  deleteDayData,
  getMLPredictions,
} = require('../controllers/reportsController');
const { authenticate, isAdmin } = require('../middleware/auth');
const { reportLimiter } = require('../middleware/rateLimiter');
const { cacheMiddleware } = require('../config/redis');

// GET /api/reports/daily-dashboard - Get dashboard data (cached for 5 minutes)
router.get('/daily-dashboard', authenticate, cacheMiddleware(300), getDailyDashboard);

// GET /api/reports/top-wasted-items - Get top wasted items (cached for 10 minutes)
router.get('/top-wasted-items', authenticate, cacheMiddleware(600), getTopWastedItems);

// GET /api/reports/monthly-waste - Get monthly waste report (cached for 1 hour)
router.get('/monthly-waste', authenticate, reportLimiter, cacheMiddleware(3600), getMonthlyWaste);

// GET /api/reports/predict-demand - Predict demand (rate limited, cached for 15 minutes)
router.get('/predict-demand', authenticate, reportLimiter, cacheMiddleware(900), predictDemand);

// GET /api/reports/history-7-days - Get 7 days history (cached for 10 minutes)
router.get('/history-7-days', authenticate, cacheMiddleware(600), getHistory7Days);

// DELETE /api/reports/delete-day-data - Delete entire day data (Admin only)
router.delete('/delete-day-data', authenticate, isAdmin, deleteDayData);

// GET /api/reports/ml-predictions - Get ML-based predictions and recommendations
router.get('/ml-predictions', authenticate, getMLPredictions);

module.exports = router;
