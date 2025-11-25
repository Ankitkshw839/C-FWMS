/**
 * AI Controller
 * Handles AI-powered queries and predictions
 */

const aiService = require('../services/aiService');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Ask AI a natural language question
 * POST /api/ai/ask
 */
const askAI = async (req, res, next) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return errorResponse(res, 'Question is required', 400);
    }

    console.log('🤖 AI Query from user:', req.user?.email, '|', question);

    const result = await aiService.askQuestion(question.trim());

    if (result.success) {
      return successResponse(res, result, 'Query processed successfully');
    } else {
      return errorResponse(res, result.error || 'Failed to process query', 500);
    }
  } catch (error) {
    console.error('❌ AI Ask Error:', error);
    next(error);
  }
};

/**
 * Get prediction for food demand
 * POST /api/ai/predict
 */
const predictDemand = async (req, res, next) => {
  try {
    const { item, date } = req.body;

    if (!item || !date) {
      return errorResponse(res, 'Item name and date are required', 400);
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return errorResponse(res, 'Date must be in YYYY-MM-DD format', 400);
    }

    console.log('🔮 Prediction request:', item, 'for', date);

    const result = await aiService.predictDemand(item, date);

    if (result.success) {
      return successResponse(res, result, 'Prediction generated successfully');
    } else {
      return errorResponse(res, result.message || 'Failed to generate prediction', 500);
    }
  } catch (error) {
    console.error('❌ Prediction Error:', error);
    next(error);
  }
};

/**
 * Get AI chat suggestions
 * GET /api/ai/suggestions
 */
const getSuggestions = async (req, res, next) => {
  try {
    const suggestions = [
      {
        category: 'Waste Analysis',
        questions: [
          'How much food was wasted last week?',
          'Show me top 5 items with most waste this month',
          'What was the waste percentage yesterday?',
          'Which meal type has the highest waste?',
        ],
      },
      {
        category: 'Demand Predictions',
        questions: [
          'How much rice should we prepare tomorrow?',
          'Predict dal demand for next Monday',
          'What will be the expected students tomorrow?',
        ],
      },
      {
        category: 'Consumption Patterns',
        questions: [
          'How many students were served lunch today?',
          'What is the average consumption this week?',
          'Show me consumption trends for breakfast',
        ],
      },
      {
        category: 'Inventory Status',
        questions: [
          'Which items are low in stock?',
          'Show current stock levels',
          'What items need reordering?',
        ],
      },
      {
        category: 'Historical Data',
        questions: [
          'Show me data for last month',
          'Compare this week vs last week waste',
          'What was prepared most in October?',
        ],
      },
    ];

    return successResponse(res, { suggestions }, 'Suggestions retrieved');
  } catch (error) {
    console.error('❌ Suggestions Error:', error);
    next(error);
  }
};

/**
 * Get database schema for reference
 * GET /api/ai/schema
 */
const getSchema = async (req, res, next) => {
  try {
    const schema = aiService.getDatabaseSchema();
    return successResponse(res, { schema }, 'Schema retrieved');
  } catch (error) {
    console.error('❌ Schema Error:', error);
    next(error);
  }
};

module.exports = {
  askAI,
  predictDemand,
  getSuggestions,
  getSchema,
};
