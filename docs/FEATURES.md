# C-FWMS Features & Technical Specifications

## 🎯 System Overview

The Canteen Food Waste Reduction & Management System (C-FWMS) is a comprehensive full-stack web application designed to minimize food waste in college canteens through intelligent tracking, analytics, and predictive modeling.

---

## 📋 Complete Feature List

### 1. **User Authentication & Authorization**
- ✅ JWT-based secure authentication
- ✅ Role-based access control (Admin & Staff)
- ✅ Password hashing with bcryptjs
- ✅ Protected routes and API endpoints
- ✅ Session management with token refresh

### 2. **Menu Management** (Admin Only)
- ✅ Add, edit, and delete menu items
- ✅ Categorize items (Main Course, Side Dish, Beverage, Dessert)
- ✅ Track nutritional information (calories)
- ✅ Search and filter menu items
- ✅ Real-time updates

### 3. **Meal Configuration**
- ✅ Pre-configured meal types:
  - Breakfast (07:00-09:00)
  - Lunch (12:00-14:00)
  - Snacks (16:00-17:00)
  - Dinner (19:00-21:00)
- ✅ Link menu items to specific meals
- ✅ View meal-wise menu planning

### 4. **Daily Preparation Tracking**
- ✅ Log food preparation by meal type
- ✅ Record quantity prepared with units (kg, liters, pieces)
- ✅ Date-wise preparation history
- ✅ Link preparations to specific menu items
- ✅ Preparation summary reports

### 5. **Consumption Monitoring**
- ✅ Track actual food consumption
- ✅ Record number of students served
- ✅ Link consumption to preparation records
- ✅ Calculate consumption efficiency
- ✅ Date-wise consumption analytics

### 6. **Waste Logging & Analytics**
- ✅ Automatic waste percentage calculation
  - Formula: `Waste % = (Leftover / Prepared) × 100`
- ✅ Record leftover quantities
- ✅ Add notes for waste reasons
- ✅ Color-coded waste indicators:
  - 🟢 Green: < 10% waste (Good)
  - 🟡 Yellow: 10-15% waste (Moderate)
  - 🔴 Red: > 15% waste (High)
- ✅ Historical waste trends

### 7. **Inventory Management**
- ✅ Track raw materials and ingredients
- ✅ Real-time stock quantity monitoring
- ✅ Set minimum threshold alerts
- ✅ Low stock notifications
- ✅ Last updated timestamps
- ✅ Multiple unit types support
- ✅ Update stock after usage

### 8. **Comprehensive Dashboard**
- ✅ Today's statistics:
  - Total prepared
  - Total consumed
  - Total waste
  - Average waste percentage
  - Students served
- ✅ 7-day waste trend (Line chart)
- ✅ 7-day consumption trend (Bar chart)
- ✅ Low stock alerts panel
- ✅ Real-time data updates

### 9. **Advanced Reports & Analytics**

#### A. Top Wasted Items Report
- ✅ Identify most wasted food items
- ✅ Calculate total waste per item
- ✅ Average waste percentage
- ✅ Occurrence frequency
- ✅ Configurable top N items (default: 5)

#### B. Monthly Waste Report
- ✅ Month-wise waste summary
- ✅ Total waste and consumption
- ✅ Average waste percentage
- ✅ Waste breakdown by meal type
- ✅ Pie chart visualization

#### C. Demand Prediction
- ✅ **7-Day Moving Average Algorithm**
  - Analyzes last 7 days consumption
  - Predicts next-day requirements
  - Item-wise predictions
- ✅ Confidence levels:
  - High: Based on 5+ days data
  - Medium: Based on 3-4 days data
  - Low: Based on < 3 days data
- ✅ Meal-type wise predictions
- ✅ Unit-specific predictions

#### D. Daily Dashboard Analytics
- ✅ Multi-metric overview
- ✅ Visual trend analysis
- ✅ Inventory alerts
- ✅ Consumption patterns

### 10. **User Interface Features**

#### Design System
- ✅ Clean, modern Apple/Google-inspired UI
- ✅ Blue and white color theme
- ✅ Tailwind CSS for styling
- ✅ Responsive mobile-first design
- ✅ Smooth animations and transitions

#### Charts & Visualizations
- ✅ Line charts for trends
- ✅ Bar charts for comparisons
- ✅ Pie charts for distributions
- ✅ Interactive tooltips
- ✅ Legend controls
- ✅ Recharts library integration

#### User Experience
- ✅ Modal-based forms
- ✅ Date pickers for filtering
- ✅ Real-time validation
- ✅ Loading states
- ✅ Error handling
- ✅ Success notifications
- ✅ Confirmation dialogs

### 11. **Data Management**

#### CRUD Operations
- ✅ Complete Create, Read, Update, Delete for:
  - Menu items
  - Preparations
  - Consumption records
  - Waste logs
  - Inventory items

#### Data Validation
- ✅ Frontend validation with React Hook Form
- ✅ Backend validation with Zod
- ✅ Type safety with TypeScript
- ✅ Constraint checks at database level

#### Data Integrity
- ✅ Foreign key relationships
- ✅ Cascade deletes
- ✅ Unique constraints
- ✅ Not null constraints
- ✅ Automatic timestamps

---

## 🏗 Technical Architecture

### Frontend Stack
```
Next.js 14 (App Router)
├── React 18
├── TypeScript
├── Tailwind CSS
├── Recharts (Charts)
├── Axios (HTTP Client)
├── React Hook Form (Forms)
└── Zod (Validation)
```

### Backend Stack
```
Node.js + Express.js
├── Prisma ORM
├── PostgreSQL Database
├── JWT Authentication
├── bcryptjs (Password Hashing)
├── Zod (Validation)
├── Helmet (Security)
└── CORS (Cross-Origin)
```

### Database Schema
- **9 Tables:**
  1. users
  2. meals
  3. menu_items
  4. meal_menu (junction)
  5. daily_preparation
  6. daily_consumption
  7. waste_log
  8. inventory
  9. inventory_usage

- **Relationships:**
  - One-to-Many
  - Many-to-Many (via junction table)
  - Cascade deletes
  - Foreign key constraints

---

## 🔒 Security Features

### Authentication
- ✅ JWT tokens with expiration
- ✅ Secure password hashing (bcrypt with salt rounds)
- ✅ Token-based session management
- ✅ Auto-logout on token expiry

### Authorization
- ✅ Role-based access control
- ✅ Protected API routes
- ✅ Admin-only operations
- ✅ Route guards on frontend

### Security Headers
- ✅ Helmet.js security headers
- ✅ CORS configuration
- ✅ XSS protection
- ✅ SQL injection prevention (Prisma ORM)

### Data Protection
- ✅ Input sanitization
- ✅ Request validation
- ✅ Environment variables for secrets
- ✅ Secure token storage (localStorage)

---

## 📊 Algorithms & Calculations

### 1. Waste Percentage Calculation
```javascript
wastePercent = (leftoverQuantity / quantityPrepared) × 100
```

### 2. Demand Prediction (7-Day Moving Average)
```javascript
predictedQuantity = SUM(last_7_days_consumption) / COUNT(days)

Confidence Level:
- High: basedOnDays >= 5
- Medium: basedOnDays >= 3
- Low: basedOnDays < 3
```

### 3. Efficiency Calculation
```javascript
efficiency = (quantityConsumed / quantityPrepared) × 100
```

### 4. Low Stock Detection
```javascript
isLowStock = stockQuantity <= minThreshold
```

---

## 📈 Key Performance Indicators (KPIs)

The system tracks these KPIs:

1. **Daily Waste Percentage** - Target: < 10%
2. **Food Efficiency** - Target: > 90%
3. **Prediction Accuracy** - Confidence levels
4. **Students Served** - Daily tracking
5. **Inventory Turnover** - Stock usage rate
6. **Waste Reduction Trend** - Week-over-week

---

## 🎨 UI Screens (Complete List)

1. **Login Page** - Authentication
2. **Dashboard** - Analytics overview
3. **Menu Management** - CRUD for menu items
4. **Daily Preparation** - Log preparations
5. **Daily Consumption** - Track consumption
6. **Waste Logging** - Record waste
7. **Inventory Management** - Stock control
8. **Reports & Analytics** - Insights
9. **User Profile** - (Future: Settings)

---

## 🔄 API Endpoints Summary

### Total Endpoints: 27

#### Authentication (2)
- POST /auth/login
- POST /auth/register

#### Menu (4)
- GET /menu/all
- POST /menu/create
- PUT /menu/update/:id
- DELETE /menu/delete/:id

#### Meals (2)
- GET /meals/types
- GET /meals/menu/:mealId

#### Preparation (3)
- POST /preparation/add
- GET /preparation/by-date
- GET /preparation/:id

#### Consumption (2)
- POST /consumption/add
- GET /consumption/by-date

#### Waste (3)
- POST /waste/add
- GET /waste/by-date
- GET /waste/summary

#### Inventory (5)
- GET /inventory/all
- POST /inventory/add
- PUT /inventory/update/:id
- DELETE /inventory/delete/:id
- GET /inventory/low-stock

#### Reports (4)
- GET /reports/daily-dashboard
- GET /reports/top-wasted-items
- GET /reports/monthly-waste
- GET /reports/predict-demand

#### Health (1)
- GET /health

---

## 📦 Sample Data Included

The seed script creates:
- 2 Users (Admin & Staff)
- 4 Meal types
- 20 Menu items
- 14 Inventory items
- 10 days of sample data:
  - 70 Preparation records
  - 70 Consumption records
  - 70 Waste logs

---

## 🚀 Performance Optimizations

1. **Database Indexing** - Primary & foreign keys
2. **API Response Caching** - Future enhancement
3. **Lazy Loading** - Next.js code splitting
4. **Optimized Queries** - Prisma includes
5. **Efficient Joins** - Minimal N+1 queries
6. **Chart Performance** - Recharts optimization

---

## 🎯 Business Impact

### Waste Reduction Goals
- **Target**: Reduce food waste by 30% in 6 months
- **Method**: Data-driven preparation planning
- **Tracking**: Daily waste percentage monitoring

### Cost Savings
- **Reduced Food Waste** = Lower food costs
- **Optimized Inventory** = Less spoilage
- **Better Planning** = Efficient resource use

### Sustainability
- **Environmental Impact**: Less food in landfills
- **Social Responsibility**: Feed more students
- **Resource Efficiency**: Optimize food usage

---

## 🔧 Future Enhancements (Roadmap)

1. **Mobile App** - React Native version
2. **Email Notifications** - Automated alerts
3. **Advanced Analytics** - ML-based predictions
4. **Export Reports** - PDF/Excel exports
5. **Multi-Canteen Support** - Scale to multiple locations
6. **Student Feedback** - Meal rating system
7. **Recipe Management** - Ingredient tracking
8. **Supplier Integration** - Automated ordering
9. **Budget Tracking** - Financial analytics
10. **Real-time Dashboard** - WebSocket updates

---

## ✅ Production-Ready Checklist

- [x] RESTful API design
- [x] MVC architecture
- [x] Input validation
- [x] Error handling
- [x] Security headers
- [x] CORS configuration
- [x] Environment variables
- [x] Database migrations
- [x] Seed data
- [x] API documentation
- [x] Setup instructions
- [x] Postman collection
- [x] TypeScript types
- [x] Responsive design
- [x] Loading states
- [x] Error messages

---

## 📝 Code Quality

- **Clean Code**: Well-commented and organized
- **Consistent Naming**: camelCase, PascalCase conventions
- **Modular Structure**: Separated concerns
- **DRY Principle**: Reusable components
- **Error Handling**: Try-catch blocks
- **Type Safety**: TypeScript throughout

---

**Built with ❤️ for reducing food waste and improving canteen management**
