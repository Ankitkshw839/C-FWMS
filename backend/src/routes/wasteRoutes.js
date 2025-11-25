/**
 * Waste Routes
 * /api/waste
 */

const express = require('express');
const router = express.Router();
const {
  addWaste,
  getWasteByDate,
  getWasteSummary,
  deleteWaste,
} = require('../controllers/wasteController');
const { validate, addWasteSchema } = require('../utils/validation');
const { authenticate, isAdmin } = require('../middleware/auth');

// POST /api/waste/add - Add waste log
router.post('/add', authenticate, validate(addWasteSchema), addWaste);

// GET /api/waste/by-date - Get waste logs by date
router.get('/by-date', authenticate, getWasteByDate);

// GET /api/waste/summary - Get waste summary
router.get('/summary', authenticate, getWasteSummary);

// DELETE /api/waste/delete/:id - Delete waste (Admin only)
router.delete('/delete/:id', authenticate, isAdmin, deleteWaste);

module.exports = router;
