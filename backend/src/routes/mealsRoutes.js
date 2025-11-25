/**
 * Meals Routes
 * /api/meals
 */

const express = require('express');
const router = express.Router();
const { getMealTypes, getMealMenu } = require('../controllers/mealsController');
const { authenticate } = require('../middleware/auth');

// GET /api/meals/types - Get all meal types
router.get('/types', authenticate, getMealTypes);

// GET /api/meals/menu/:mealId - Get menu for specific meal
router.get('/menu/:mealId', authenticate, getMealMenu);

module.exports = router;
