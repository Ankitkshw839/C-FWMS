/**
 * Example usage file demonstrating new features
 * This file shows how to use rate limiting, caching, file upload, and email notifications
 */

// ========================================
// 1. RATE LIMITING EXAMPLES
// ========================================

/**
 * Apply rate limiting to specific routes
 * 
 * Example in authRoutes.js:
 * const { authLimiter } = require('../middleware/rateLimiter');
 * router.post('/login', authLimiter, login);
 * router.post('/register', authLimiter, register);
 * 
 * Example in reportsRoutes.js:
 * const { reportLimiter } = require('../middleware/rateLimiter');
 * router.get('/generate', authenticate, reportLimiter, generateReport);
 */

// ========================================
// 2. REDIS CACHING EXAMPLES
// ========================================

/**
 * Example 1: Cache middleware for routes
 * 
 * const { cacheMiddleware } = require('../config/redis');
 * 
 * // Cache for 5 minutes (300 seconds)
 * router.get('/menu', cacheMiddleware(300), getMenu);
 * 
 * // Cache for 1 hour (3600 seconds)
 * router.get('/reports/monthly', authenticate, cacheMiddleware(3600), getMonthlyReport);
 */

/**
 * Example 2: Manual cache operations in controllers
 * 
 * const { setCache, getCache, deleteCache } = require('../config/redis');
 * 
 * // In a controller:
 * async function getMenu(req, res) {
 *   const cacheKey = 'menu:active';
 *   
 *   // Try to get from cache first
 *   const cached = await getCache(cacheKey);
 *   if (cached) {
 *     return successResponse(res, cached, 'Menu retrieved from cache');
 *   }
 *   
 *   // If not in cache, fetch from database
 *   const menu = await prisma.menu.findMany({ where: { active: true } });
 *   
 *   // Store in cache for 5 minutes
 *   await setCache(cacheKey, menu, 300);
 *   
 *   return successResponse(res, menu, 'Menu retrieved');
 * }
 * 
 * // Clear cache when data is updated
 * async function updateMenu(req, res) {
 *   // Update database
 *   const updated = await prisma.menu.update(...);
 *   
 *   // Clear related cache
 *   await deleteCache('menu:active');
 *   await clearCache('cache:/api/menu*'); // Clear all menu-related cache
 *   
 *   return successResponse(res, updated, 'Menu updated');
 * }
 */

// ========================================
// 3. FILE UPLOAD EXAMPLES
// ========================================

/**
 * Example 1: Single file upload
 * 
 * const { upload, handleUploadError } = require('../middleware/upload');
 * const { uploadLimiter } = require('../middleware/rateLimiter');
 * 
 * router.post('/inventory/import',
 *   authenticate,
 *   uploadLimiter,
 *   upload.single('file'),
 *   handleUploadError,
 *   importInventory
 * );
 * 
 * // In controller:
 * async function importInventory(req, res) {
 *   if (!req.file) {
 *     return errorResponse(res, 'No file uploaded', 400);
 *   }
 *   
 *   const filePath = req.file.path;
 *   // Process the file...
 *   
 *   return successResponse(res, { imported: true });
 * }
 */

/**
 * Example 2: Image upload for menu items
 * 
 * const { imageUpload, handleUploadError } = require('../middleware/upload');
 * 
 * router.post('/menu/:id/image',
 *   authenticate,
 *   uploadLimiter,
 *   imageUpload.single('image'),
 *   handleUploadError,
 *   uploadMenuImage
 * );
 * 
 * async function uploadMenuImage(req, res) {
 *   const { id } = req.params;
 *   
 *   if (!req.file) {
 *     return errorResponse(res, 'No image uploaded', 400);
 *   }
 *   
 *   // Update menu item with image path
 *   const updated = await prisma.menu.update({
 *     where: { id: parseInt(id) },
 *     data: { image: req.file.filename }
 *   });
 *   
 *   return successResponse(res, updated, 'Image uploaded');
 * }
 */

/**
 * Example 3: Multiple file upload
 * 
 * router.post('/reports/attachments',
 *   authenticate,
 *   upload.array('files', 5), // Max 5 files
 *   handleUploadError,
 *   uploadAttachments
 * );
 * 
 * async function uploadAttachments(req, res) {
 *   if (!req.files || req.files.length === 0) {
 *     return errorResponse(res, 'No files uploaded', 400);
 *   }
 *   
 *   const files = req.files.map(file => ({
 *     filename: file.filename,
 *     path: `/uploads/${file.filename}`
 *   }));
 *   
 *   return successResponse(res, { files });
 * }
 */

// ========================================
// 4. EMAIL NOTIFICATION EXAMPLES
// ========================================

/**
 * Example 1: Send welcome email on user registration
 * 
 * const emailService = require('../services/emailService');
 * 
 * async function register(req, res) {
 *   // Create user
 *   const user = await prisma.user.create({
 *     data: { ...req.body }
 *   });
 *   
 *   // Send welcome email
 *   await emailService.sendWelcomeEmail(user);
 *   
 *   return successResponse(res, user, 'User registered');
 * }
 */

/**
 * Example 2: Send low inventory alert
 * 
 * async function checkInventoryLevels() {
 *   const lowStockItems = await prisma.inventory.findMany({
 *     where: {
 *       quantity: { lte: prisma.raw('minimumQuantity') }
 *     }
 *   });
 *   
 *   for (const item of lowStockItems) {
 *     // Send alert to managers
 *     const managers = await prisma.user.findMany({
 *       where: { role: 'MANAGER' }
 *     });
 *     
 *     const emails = managers.map(m => m.email);
 *     await emailService.sendLowInventoryAlert(item, emails);
 *   }
 * }
 */

/**
 * Example 3: Send daily summary report
 * 
 * async function sendDailySummary() {
 *   // Calculate summary
 *   const summary = {
 *     mealsPrepared: await prisma.preparation.count({ where: { date: today } }),
 *     mealsConsumed: await prisma.consumption.count({ where: { date: today } }),
 *     foodWaste: await prisma.waste.aggregate({
 *       _sum: { quantity: true },
 *       where: { date: today }
 *     }),
 *   };
 *   
 *   // Send to all managers
 *   const managers = await prisma.user.findMany({
 *     where: { role: 'MANAGER' }
 *   });
 *   
 *   const emails = managers.map(m => m.email);
 *   await emailService.sendDailySummaryReport(summary, emails);
 * }
 */

/**
 * Example 4: Custom email
 * 
 * async function sendCustomNotification(userId, subject, message) {
 *   const user = await prisma.user.findUnique({ where: { id: userId } });
 *   
 *   const html = `
 *     <div style="font-family: Arial, sans-serif;">
 *       <h2>${subject}</h2>
 *       <p>${message}</p>
 *     </div>
 *   `;
 *   
 *   await emailService.sendEmail(user.email, subject, html);
 * }
 */

module.exports = {
  // Export examples if needed
};
