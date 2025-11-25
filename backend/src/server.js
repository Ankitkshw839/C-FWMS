/**
 * Main Server File
 * Entry point for Canteen Food Waste Management System Backend
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { securityHeaders, sanitizeRequest, corsOptions } = require('./middleware/security');
const { apiLimiter } = require('./middleware/rateLimiter');
const { connectRedis } = require('./config/redis');

// Import routes
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const mealsRoutes = require('./routes/mealsRoutes');
const preparationRoutes = require('./routes/preparationRoutes');
const consumptionRoutes = require('./routes/consumptionRoutes');
const wasteRoutes = require('./routes/wasteRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const reportsRoutes = require('./routes/reportsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const aiRoutes = require('./routes/aiRoutes');
const studentRoutes = require('./routes/studentRoutes');

// Initialize Express app
const app = express();

// Middleware
app.use(securityHeaders); // Enhanced security headers
app.use(cors(corsOptions)); // CORS with enhanced configuration
app.use(express.json({ limit: '50mb' })); // Parse JSON bodies with larger limit for images
app.use(express.urlencoded({ extended: true, limit: '50mb' })); // Parse URL-encoded bodies with larger limit
app.use(sanitizeRequest); // Request sanitization
app.use(apiLimiter); // Rate limiting

// Request logging (development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// Serve static files (uploads)
app.use('/uploads', express.static('uploads'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/meals', mealsRoutes);
app.use('/api/preparation', preparationRoutes);
app.use('/api/consumption', consumptionRoutes);
app.use('/api/waste', wasteRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/ai', aiRoutes); // AI-powered queries
app.use('/api/students', studentRoutes); // Student portal

// 404 handler - must be after all routes
app.use(notFound);

// Error handler - must be last
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

// Initialize Redis connection (optional - runs in background)
connectRedis();

app.listen(PORT, () => {
  console.log('===========================================');
  console.log('🍽️  C-FWMS Backend Server Started');
  console.log('===========================================');
  console.log(`📡 Server: http://localhost:${PORT}`);
  console.log(`🏥 Health: http://localhost:${PORT}/health`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('===========================================');
});

module.exports = app;
