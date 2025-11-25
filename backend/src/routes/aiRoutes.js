/**
 * AI Routes
 * /api/ai
 */

const express = require('express');
const router = express.Router();
const { askAI, predictDemand, getSuggestions, getSchema } = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');

// All AI routes require authentication
router.use(authenticate);

// POST /api/ai/ask - Ask AI a natural language question
router.post('/ask', askAI);

// POST /api/ai/predict - Get demand prediction
router.post('/predict', predictDemand);

// GET /api/ai/suggestions - Get sample questions
router.get('/suggestions', getSuggestions);

// GET /api/ai/schema - Get database schema
router.get('/schema', getSchema);

module.exports = router;
