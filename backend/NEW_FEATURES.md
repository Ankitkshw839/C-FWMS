# New Features Documentation

This document describes the newly added features to the C-FWMS backend system.

## Table of Contents
1. [Rate Limiting & Security Headers](#rate-limiting--security-headers)
2. [Redis Caching](#redis-caching)
3. [File Upload Handling](#file-upload-handling)
4. [Email Notifications](#email-notifications)
5. [Setup Instructions](#setup-instructions)

---

## 1. Rate Limiting & Security Headers

### Overview
Protection against API abuse and enhanced security through rate limiting and security headers.

### Features
- **API Rate Limiter**: 100 requests per 15 minutes per IP
- **Auth Rate Limiter**: 5 login attempts per 15 minutes per IP
- **Report Rate Limiter**: 10 report requests per 5 minutes per IP
- **Upload Rate Limiter**: 20 file uploads per hour per IP
- **Enhanced Security Headers**: CSP, HSTS, XSS protection, etc.
- **Request Sanitization**: Automatic XSS filtering

### Files Created
- `src/middleware/rateLimiter.js` - Rate limiting middleware
- `src/middleware/security.js` - Enhanced security configuration

### Usage Example
```javascript
const { authLimiter } = require('../middleware/rateLimiter');

// Apply to specific routes
router.post('/login', authLimiter, login);
```

### Configuration
All rate limiting configurations are in the middleware files and can be adjusted:
- `windowMs`: Time window for rate limiting
- `max`: Maximum number of requests allowed

---

## 2. Redis Caching

### Overview
Optional Redis-based caching layer for improved performance on read-heavy operations.

### Features
- **Automatic Caching Middleware**: Cache route responses automatically
- **Manual Cache Operations**: Set, get, delete cache manually
- **Pattern-based Cache Clearing**: Clear multiple cache entries
- **Graceful Degradation**: Works without Redis if unavailable

### Files Created
- `src/config/redis.js` - Redis configuration and utilities

### Usage Examples

#### Automatic Route Caching
```javascript
const { cacheMiddleware } = require('../config/redis');

// Cache for 5 minutes (300 seconds)
router.get('/menu', cacheMiddleware(300), getMenu);

// Cache for 1 hour
router.get('/reports/monthly', authenticate, cacheMiddleware(3600), getMonthlyReport);
```

#### Manual Cache Operations
```javascript
const { setCache, getCache, deleteCache, clearCache } = require('../config/redis');

// Get from cache
const cached = await getCache('menu:active');
if (cached) {
  return res.json(cached);
}

// Set cache (5 minutes)
await setCache('menu:active', data, 300);

// Delete specific cache
await deleteCache('menu:active');

// Clear pattern-based cache
await clearCache('cache:/api/menu*');
```

### Setup
1. Install Redis: `https://redis.io/docs/getting-started/`
2. Add to `.env`: `REDIS_URL=redis://localhost:6379`
3. Redis is optional - app works without it

### Applied To
- Daily dashboard (5 minutes cache)
- Top wasted items (10 minutes cache)
- Monthly waste reports (1 hour cache)
- Demand predictions (15 minutes cache)
- 7-day history (10 minutes cache)

---

## 3. File Upload Handling

### Overview
Secure file upload system with validation, size limits, and file type filtering.

### Features
- **Multiple Upload Types**: General, images, documents
- **File Size Limits**: Configurable per upload type
- **File Type Validation**: MIME type and extension checking
- **Unique Filenames**: Automatic timestamp-based naming
- **Error Handling**: Comprehensive error messages
- **Static File Serving**: Uploaded files accessible via URL

### Files Created
- `src/middleware/upload.js` - File upload middleware
- `src/routes/uploadRoutes.js` - File upload routes
- `uploads/` directory - File storage location

### Upload Types

#### General Upload (5MB limit)
- Allowed: JPEG, JPG, PNG, GIF, PDF, DOC, DOCX, XLS, XLSX, CSV

#### Image Upload (2MB limit)
- Allowed: JPEG, JPG, PNG, GIF

#### Document Upload (10MB limit)
- Allowed: PDF, DOC, DOCX, XLS, XLSX, CSV

### API Endpoints

#### Upload Single File
```
POST /api/upload/single
Content-Type: multipart/form-data
Authorization: Bearer {token}

Body:
- file: [file]

Response:
{
  "success": true,
  "data": {
    "file": {
      "filename": "example-1732012345-123456789.jpg",
      "originalName": "example.jpg",
      "size": 102400,
      "mimetype": "image/jpeg",
      "path": "/uploads/example-1732012345-123456789.jpg"
    }
  }
}
```

#### Upload Multiple Files
```
POST /api/upload/multiple
Content-Type: multipart/form-data
Authorization: Bearer {token}

Body:
- files: [file1, file2, file3] (max 5)

Response:
{
  "success": true,
  "data": {
    "files": [...]
  }
}
```

#### Upload Image
```
POST /api/upload/image
Body: image (image file only)
```

#### Upload Document
```
POST /api/upload/document
Body: document (document file only)
```

### Usage in Controllers
```javascript
const { upload, handleUploadError } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');

router.post('/inventory/import',
  authenticate,
  uploadLimiter,
  upload.single('file'),
  handleUploadError,
  async (req, res) => {
    if (!req.file) {
      return errorResponse(res, 'No file uploaded', 400);
    }
    
    const filePath = req.file.path;
    // Process the file...
    
    return successResponse(res, { imported: true });
  }
);
```

---

## 4. Email Notifications

### Overview
Comprehensive email notification system using Nodemailer with pre-built templates.

### Features
- **Multiple Email Types**: Welcome, password reset, alerts, reports
- **HTML Templates**: Professional email templates
- **Batch Sending**: Send to multiple recipients
- **Error Handling**: Graceful failure handling
- **Optional Service**: App works without email configuration

### Files Created
- `src/services/emailService.js` - Email service

### Email Types

#### 1. Welcome Email
Sent when a new user is registered.
```javascript
const emailService = require('../services/emailService');
await emailService.sendWelcomeEmail(user);
```

#### 2. Password Reset
Sent when user requests password reset.
```javascript
await emailService.sendPasswordResetEmail(user, resetToken);
```

#### 3. Low Inventory Alert
Sent when inventory falls below minimum level.
```javascript
await emailService.sendLowInventoryAlert(inventoryItem, ['manager1@email.com', 'manager2@email.com']);
```

#### 4. High Waste Alert
Sent when unusually high food waste is detected.
```javascript
await emailService.sendHighWasteAlert(wasteData, ['manager@email.com']);
```

#### 5. Daily Summary Report
Sent with daily statistics.
```javascript
await emailService.sendDailySummaryReport(summary, ['admin@email.com']);
```

#### 6. Custom Email
Send any custom email.
```javascript
await emailService.sendEmail(
  'recipient@email.com',
  'Subject',
  '<h1>HTML Content</h1>',
  'Plain text content'
);
```

### Setup

#### Gmail Configuration
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@cfwms.com
EMAIL_FROM_NAME=C-FWMS System
```

**Note**: For Gmail, use App Password (not regular password):
1. Enable 2-factor authentication
2. Go to Google Account > Security > App Passwords
3. Generate app password for "Mail"

#### Other SMTP Providers
```env
# Outlook
SMTP_HOST=smtp.office365.com
SMTP_PORT=587

# SendGrid
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
```

### Integration Examples

#### User Registration
```javascript
async function register(req, res) {
  const user = await prisma.user.create({ data: req.body });
  
  // Send welcome email
  await emailService.sendWelcomeEmail(user);
  
  return successResponse(res, user, 'User registered');
}
```

#### Inventory Check (Scheduled Job)
```javascript
async function checkInventoryLevels() {
  const lowStockItems = await prisma.inventory.findMany({
    where: { quantity: { lte: minimumQuantity } }
  });
  
  for (const item of lowStockItems) {
    const managers = await prisma.user.findMany({
      where: { role: 'MANAGER' }
    });
    
    const emails = managers.map(m => m.email);
    await emailService.sendLowInventoryAlert(item, emails);
  }
}
```

---

## 5. Setup Instructions

### Installation

1. **Install Dependencies**
```bash
cd backend
npm install
```

New packages installed:
- `express-rate-limit` - Rate limiting
- `redis` - Redis client for caching
- `multer` - File upload handling
- `nodemailer` - Email sending

2. **Configure Environment Variables**

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Edit `.env` with your values:
```env
# Required
DATABASE_URL="postgresql://user:password@localhost:5432/cfwms"
JWT_SECRET="your-secret-key"
PORT=5000

# Optional - Redis (for caching)
REDIS_URL="redis://localhost:6379"

# Optional - Email (for notifications)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
EMAIL_FROM="noreply@cfwms.com"
```

3. **Install Optional Services**

#### Redis (Optional - for caching)
```bash
# Windows (using Chocolatey)
choco install redis-64

# Or download from: https://github.com/microsoftarchive/redis/releases

# Start Redis
redis-server
```

If Redis is not installed, the app will work without caching.

4. **Create Upload Directory**
The `uploads/` directory is created automatically, but you can create it manually:
```bash
mkdir uploads
```

5. **Start the Server**
```bash
npm run dev
```

### Testing

#### Test Rate Limiting
Make multiple requests to `/api/auth/login` to trigger rate limiting (6+ requests in 15 minutes).

#### Test Caching
1. Make a request to `/api/reports/daily-dashboard`
2. Check console for cache miss
3. Make the same request again
4. Should see faster response (cache hit)

#### Test File Upload
```bash
curl -X POST http://localhost:5000/api/upload/single \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@./test-file.jpg"
```

#### Test Email
Add this test endpoint to verify email configuration:
```javascript
router.get('/test-email', async (req, res) => {
  const result = await emailService.verifyConnection();
  res.json(result);
});
```

### Monitoring

#### Check Redis Connection
```bash
redis-cli ping
# Should return: PONG
```

#### Check Redis Cache
```bash
redis-cli
> KEYS cache:*
> GET cache:/api/reports/daily-dashboard
```

#### Check Uploaded Files
```bash
ls uploads/
```

### Production Considerations

1. **Rate Limiting**: Adjust limits based on your traffic
2. **Redis**: Use Redis Cluster for high availability
3. **File Upload**: Consider cloud storage (AWS S3, Azure Blob)
4. **Email**: Use dedicated email service (SendGrid, AWS SES)
5. **Security**: Use environment variables for all secrets
6. **Monitoring**: Add logging and monitoring for cache hits/misses

---

## Summary

### What Was Added

✅ **Rate Limiting** - Protect against abuse
✅ **Security Headers** - Enhanced security
✅ **Redis Caching** - Improved performance
✅ **File Upload** - Support for files
✅ **Email Notifications** - User engagement

### Dependencies Added
```json
{
  "express-rate-limit": "^7.1.5",
  "multer": "^1.4.5-lts.1",
  "nodemailer": "^6.9.7",
  "redis": "^4.6.12"
}
```

### Files Created/Modified
- Created: 7 new files
- Modified: 5 existing files
- Added: Upload routes and examples

### Next Steps
1. Install dependencies: `npm install`
2. Configure `.env` file
3. (Optional) Install and start Redis
4. (Optional) Configure SMTP for emails
5. Start server: `npm run dev`

For detailed usage examples, see `src/USAGE_EXAMPLES.js`.
