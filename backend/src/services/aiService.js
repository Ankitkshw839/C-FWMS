/**
 * AI Service for Natural Language Query Processing
 * Uses Google Gemini API for intelligent query understanding
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const prisma = require('../config/database');

class AIService {
  constructor() {
    this.genAI = null;
    this.model = null;
    this.initialized = false;
    this.initialize();
  }

  /**
   * Initialize Gemini AI
   */
  initialize() {
    try {
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your-gemini-api-key-here') {
        console.warn('⚠️  AI: Gemini API key not configured. AI features disabled.');
        return;
      }

      this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      this.initialized = true;
      console.log('✅ AI: Gemini service initialized');
    } catch (error) {
      console.error('❌ AI: Initialization failed:', error.message);
      this.initialized = false;
    }
  }

  /**
   * Get database schema context for AI
   */
  getDatabaseSchema() {
    return `
DATABASE SCHEMA:
================

1. meals (Meal Types)
   - id: integer (primary key)
   - meal_type: text (Breakfast, Lunch, Snacks, Dinner)
   - time_slot: text (e.g., "07:00-09:00")

2. menu_items (Food Items)
   - id: integer (primary key)
   - item_name: text (e.g., "Dal", "Rice", "Chapati")
   - category: text (Main Course, Side Dish, Beverage, Dessert)
   - calories: integer

3. meal_menu (Junction table - Links meals with menu items)
   - id: integer (primary key)
   - meal_id: integer (foreign key → meals)
   - item_id: integer (foreign key → menu_items)

4. daily_preparation (Daily Production)
   - id: integer (primary key)
   - meal_id: integer (foreign key → meals)
   - item_name: text (e.g., "Dal", "Rice")
   - date: date
   - quantity_prepared: decimal (quantity prepared)
   - unit: text (kg, liters, pieces)

5. daily_consumption (Consumption Records)
   - id: integer (primary key)
   - prep_id: integer (foreign key → daily_preparation)
   - quantity_consumed: decimal
   - students_served: integer
   - date: date

6. waste_log (Waste Tracking)
   - id: integer (primary key)
   - prep_id: integer (foreign key → daily_preparation)
   - leftover_quantity: decimal
   - waste_percent: decimal
   - date: date
   - notes: text

7. inventory (Stock Management)
   - id: integer (primary key)
   - name: text
   - stock_quantity: decimal
   - unit: text (kg, liters, pieces)
   - min_threshold: decimal
   - last_updated: timestamp

8. inventory_usage (Inventory Consumption)
   - id: integer (primary key)
   - inv_id: integer (foreign key → inventory)
   - prep_id: integer (foreign key → daily_preparation)
   - used_quantity: decimal
   - date: date

IMPORTANT NOTES:
- All quantities use decimal/float data types
- Dates use PostgreSQL date format (YYYY-MM-DD)
- Use table names and column names EXACTLY as shown above (e.g., daily_preparation NOT daily_preparations)
- All foreign key relationships are defined above
- Waste percentage is stored in waste_log.waste_percent column
`;
  }

  /**
   * Convert natural language query to SQL
   */
  async convertToSQL(userQuestion) {
    if (!this.initialized) {
      throw new Error('AI service not initialized. Please configure GEMINI_API_KEY.');
    }

    const prompt = `
You are an expert SQL query generator for a Canteen Food Waste Management System.

${this.getDatabaseSchema()}

USER QUESTION: "${userQuestion}"

TASK:
1. Analyze the user's question
2. Generate a PostgreSQL SQL query to answer it
3. Return ONLY the SQL query, nothing else
4. Use proper JOINs when needed
5. Format dates as 'YYYY-MM-DD'
6. Use aggregate functions (SUM, AVG, COUNT) when appropriate
7. Add ORDER BY and LIMIT when asking for "top" or "most"

EXAMPLES:

Q: "How much dal was wasted last week?"
A: SELECT SUM(wl.leftover_quantity) as total_waste FROM waste_log wl JOIN daily_preparation dp ON wl.prep_id = dp.id WHERE dp.item_name ILIKE '%dal%' AND wl.date >= CURRENT_DATE - INTERVAL '7 days';

Q: "Show top 3 items with most waste in October"
A: SELECT dp.item_name, SUM(wl.leftover_quantity) as total_waste FROM waste_log wl JOIN daily_preparation dp ON wl.prep_id = dp.id WHERE EXTRACT(MONTH FROM wl.date) = 10 GROUP BY dp.item_name ORDER BY total_waste DESC LIMIT 3;

Q: "What was the average waste percentage yesterday?"
A: SELECT AVG(wl.waste_percent) as avg_waste_percent FROM waste_log wl WHERE wl.date = CURRENT_DATE - INTERVAL '1 day';

Q: "How many students were served lunch yesterday?"
A: SELECT dc.students_served FROM daily_consumption dc JOIN daily_preparation dp ON dc.prep_id = dp.id JOIN meals m ON dp.meal_id = m.id WHERE m.meal_type = 'Lunch' AND dc.date = CURRENT_DATE - INTERVAL '1 day';

Now generate the SQL query for the user's question:
`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      let sqlQuery = response.text().trim();

      // Clean up the response
      sqlQuery = sqlQuery.replace(/```sql\n?/g, '').replace(/```\n?/g, '').trim();

      console.log('🤖 AI Generated SQL:', sqlQuery);
      return sqlQuery;
    } catch (error) {
      console.error('❌ AI SQL Generation Error:', error.message);
      throw new Error('Failed to generate SQL query: ' + error.message);
    }
  }

  /**
   * Execute SQL query safely
   */
  async executeQuery(sqlQuery) {
    try {
      // Security: Only allow SELECT queries
      if (!sqlQuery.trim().toUpperCase().startsWith('SELECT')) {
        throw new Error('Only SELECT queries are allowed for security reasons');
      }

      const results = await prisma.$queryRawUnsafe(sqlQuery);
      console.log('✅ Query executed successfully:', results.length, 'rows');
      return results;
    } catch (error) {
      console.error('❌ Query Execution Error:', error.message);
      throw new Error('Failed to execute query: ' + error.message);
    }
  }

  /**
   * Format query results into natural language
   */
  async formatResponse(userQuestion, queryResults) {
    if (!this.initialized) {
      return JSON.stringify(queryResults, null, 2);
    }

    const prompt = `
You are a helpful assistant explaining food waste management data.

USER ASKED: "${userQuestion}"

QUERY RESULTS:
${JSON.stringify(queryResults, null, 2)}

TASK:
1. Provide a clear, concise answer to the user's question
2. Use natural language (not technical jargon)
3. Include specific numbers and units
4. If multiple results, list them clearly
5. Add helpful insights or observations
6. Keep response under 150 words

Format as plain text (no markdown).
`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('❌ AI Response Formatting Error:', error.message);
      return JSON.stringify(queryResults, null, 2);
    }
  }

  /**
   * Main method: Ask AI a question
   */
  async askQuestion(userQuestion) {
    console.log('🤔 User Question:', userQuestion);

    try {
      // Step 1: Convert question to SQL
      const sqlQuery = await this.convertToSQL(userQuestion);

      // Step 2: Execute query
      const results = await this.executeQuery(sqlQuery);

      // Step 3: Format response
      const answer = await this.formatResponse(userQuestion, results);

      return {
        success: true,
        question: userQuestion,
        sql: sqlQuery,
        results: results,
        answer: answer,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('❌ AI Question Processing Error:', error.message);
      return {
        success: false,
        question: userQuestion,
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Get prediction for food demand (simple ML)
   */
  async predictDemand(itemName, date) {
    try {
      // Get historical data for the item
      const historicalData = await prisma.$queryRaw`
        SELECT 
          dp.date,
          dp.total_prepared,
          dc.students_served,
          fw.waste_quantity,
          EXTRACT(DOW FROM dp.date) as day_of_week
        FROM daily_preparations dp
        LEFT JOIN daily_consumptions dc ON dc.preparation_id = dp.id
        LEFT JOIN food_waste fw ON fw.preparation_id = dp.id
        JOIN meal_menus mm ON dp.meal_id = mm.meal_id
        JOIN menu_items mi ON mm.menu_item_id = mi.id
        WHERE mi.item_name ILIKE ${`%${itemName}%`}
          AND dp.date >= CURRENT_DATE - INTERVAL '60 days'
        ORDER BY dp.date DESC
        LIMIT 30
      `;

      if (historicalData.length === 0) {
        return {
          success: false,
          message: `No historical data found for "${itemName}"`,
        };
      }

      // Simple average-based prediction
      const avgPrepared = historicalData.reduce((sum, d) => sum + (parseFloat(d.total_prepared) || 0), 0) / historicalData.length;
      const avgStudents = historicalData.reduce((sum, d) => sum + (parseInt(d.students_served) || 0), 0) / historicalData.length;
      const avgWaste = historicalData.reduce((sum, d) => sum + (parseFloat(d.waste_quantity) || 0), 0) / historicalData.length;

      // Adjust for day of week
      const targetDate = new Date(date);
      const dayOfWeek = targetDate.getDay();
      
      // Weekend adjustment (typically less demand)
      let adjustment = 1.0;
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        adjustment = 0.7; // 30% less on weekends
      }

      const predictedDemand = Math.round(avgPrepared * adjustment);
      const confidence = historicalData.length >= 15 ? 'High' : historicalData.length >= 7 ? 'Medium' : 'Low';

      return {
        success: true,
        item: itemName,
        date: date,
        prediction: {
          recommended_quantity: predictedDemand,
          expected_students: Math.round(avgStudents * adjustment),
          expected_waste: Math.round(avgWaste * adjustment),
          confidence: confidence,
          based_on: `${historicalData.length} historical records`,
        },
        insights: {
          avg_prepared: Math.round(avgPrepared),
          avg_waste: Math.round(avgWaste),
          waste_percentage: Math.round((avgWaste / avgPrepared) * 100),
        },
      };
    } catch (error) {
      console.error('❌ Prediction Error:', error.message);
      return {
        success: false,
        message: 'Failed to generate prediction: ' + error.message,
      };
    }
  }
}

// Export singleton instance
module.exports = new AIService();
