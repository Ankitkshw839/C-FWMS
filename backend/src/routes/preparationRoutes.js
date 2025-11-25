/**
 * Preparation Routes
 * /api/preparation
 */

const express = require('express');
const router = express.Router();
const {
  addPreparation,
  getPreparationsByDate,
  getPreparationById,
  deletePreparation,
} = require('../controllers/preparationController');
const { validate, addPreparationSchema } = require('../utils/validation');
const { authenticate, isAdmin } = require('../middleware/auth');

// POST /api/preparation/add - Add daily preparation
router.post('/add', authenticate, validate(addPreparationSchema), addPreparation);

// GET /api/preparation/by-date - Get preparations by date
router.get('/by-date', authenticate, getPreparationsByDate);

// GET /api/preparation/:id - Get preparation by ID
router.get('/:id', authenticate, getPreparationById);

// DELETE /api/preparation/delete/:id - Delete preparation (Admin only)
router.delete('/delete/:id', authenticate, isAdmin, deletePreparation);

module.exports = router;
