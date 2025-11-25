/**
 * Consumption Routes
 * /api/consumption
 */

const express = require('express');
const router = express.Router();
const {
  addConsumption,
  getConsumptionsByDate,
  deleteConsumption,
} = require('../controllers/consumptionController');
const { validate, addConsumptionSchema } = require('../utils/validation');
const { authenticate, isAdmin } = require('../middleware/auth');

// POST /api/consumption/add - Add consumption data
router.post('/add', authenticate, validate(addConsumptionSchema), addConsumption);

// GET /api/consumption/by-date - Get consumptions by date
router.get('/by-date', authenticate, getConsumptionsByDate);

// DELETE /api/consumption/delete/:id - Delete consumption (Admin only)
router.delete('/delete/:id', authenticate, isAdmin, deleteConsumption);

module.exports = router;
