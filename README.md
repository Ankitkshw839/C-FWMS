# Canteen Food Waste Reduction & Management System (C-FWMS)

A complete production-quality system to minimize food waste in college canteens through comprehensive tracking, analytics, and prediction.

## 🎯 Features

- **Waste Tracking**: Daily monitoring of prepared, consumed, and wasted food
- **Inventory Management**: Real-time stock tracking with low-stock alerts
- **Analytics Dashboard**: Visual insights with charts and graphs
- **Demand Prediction**: AI-based prediction using 7-day average
- **Menu Planning**: Dynamic menu management
- **Multi-role Access**: Admin and Staff roles with JWT authentication
- **Comprehensive Reports**: Weekly/monthly waste summaries and top wasted items

## 🏗 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **State Management**: React Hooks
- **HTTP Client**: Axios
- **Form Validation**: React Hook Form + Zod

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Prisma
- **Authentication**: JWT
- **Validation**: Zod
- **Security**: bcryptjs, helmet, cors

### Database
- **Database**: PostgreSQL
- **ORM**: Prisma

## 📁 Project Structure

```
C-FWMS/
├── backend/                 # Express.js backend
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Custom middleware
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Helper functions
│   │   └── server.js       # Entry point
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   └── seed.js         # Seed data
│   ├── .env.example
│   └── package.json
│
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/    # React components
│   │   ├── lib/          # Utilities
│   │   ├── hooks/        # Custom hooks
│   │   └── types/        # TypeScript types
│   ├── public/           # Static assets
│   ├── .env.example
│   └── package.json
│
└── docs/
    ├── API.md            # API documentation
    └── SETUP.md          # Setup instructions
```

## ⚡ Quick Start (5 Minutes)

See **[docs/QUICKSTART.md](docs/QUICKSTART.md)** for the fastest setup.

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### 1. Verify Your Setup

```powershell
# Run verification script
.\verify-setup.ps1
```

### 2. Install Dependencies

```bash
cd e:\dbms\C-FWMS
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create `.env` file:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/cfwms"
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV="development"
```

Setup database:
```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

Start backend:
```bash
npm run dev
```

### 3. Setup Frontend

```bash
cd ../frontend
npm install
```

Create `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start frontend:
```bash
npm run dev
```

### 4. Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Prisma Studio**: `npx prisma studio` (from backend folder)

## 👤 Default Login Credentials

### Admin
- Email: `admin@canteen.com`
- Password: `admin123`

### Staff
- Email: `staff@canteen.com`
- Password: `staff123`

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register (Admin only)

### Menu Management
- `GET /api/menu/all` - Get all menu items
- `POST /api/menu/create` - Create menu item
- `PUT /api/menu/update/:id` - Update menu item
- `DELETE /api/menu/delete/:id` - Delete menu item

### Meals
- `GET /api/meals/types` - Get meal types
- `GET /api/meals/menu/:mealId` - Get meal menu

### Daily Operations
- `POST /api/preparation/add` - Add daily preparation
- `GET /api/preparation/by-date` - Get preparation by date
- `POST /api/consumption/add` - Add consumption data
- `GET /api/consumption/by-date` - Get consumption by date

### Waste Management
- `POST /api/waste/add` - Log waste
- `GET /api/waste/by-date` - Get waste by date
- `GET /api/waste/summary` - Get waste summary

### Inventory
- `GET /api/inventory/all` - Get all inventory
- `POST /api/inventory/add` - Add inventory item
- `PUT /api/inventory/update/:id` - Update inventory
- `GET /api/inventory/low-stock` - Get low stock items

### Reports
- `GET /api/reports/daily-dashboard` - Dashboard data
- `GET /api/reports/top-wasted-items` - Top wasted items
- `GET /api/reports/monthly-waste` - Monthly waste report
- `GET /api/reports/predict-demand` - Demand prediction

## 📈 Key Features Explained

### Waste Calculation
```
Waste % = (Leftover Quantity / Prepared Quantity) × 100
```

### Demand Prediction
Uses 7-day moving average:
```sql
SELECT AVG(quantity_consumed) 
FROM daily_consumption 
WHERE date >= CURRENT_DATE - INTERVAL '7 days'
```

### Inventory Alerts
Automatically tracks items below minimum threshold and displays alerts on dashboard.

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- CORS protection
- Helmet.js security headers
- Input validation with Zod
- SQL injection prevention (Prisma ORM)

## 📱 UI Screens

1. **Login Page** - Clean authentication
2. **Dashboard** - Analytics with charts and KPIs
3. **Menu Management** - CRUD operations for menu items
4. **Daily Preparation** - Log meal preparations
5. **Daily Consumption** - Track student consumption
6. **Waste Logging** - Record leftover food
7. **Inventory** - Stock management with alerts
8. **Reports** - Comprehensive analytics and predictions
9. **Settings** - User management (Admin only)

## 🧪 Testing

### Test API with curl

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@canteen.com","password":"admin123"}'

# Get dashboard data (replace TOKEN)
curl http://localhost:5000/api/reports/daily-dashboard \
  -H "Authorization: Bearer TOKEN"
```

## 📦 Database Schema

See `backend/prisma/schema.prisma` for complete schema with:
- 9 tables with proper relationships
- Foreign key constraints
- Unique constraints
- Cascade deletes
- Timestamps

## 🎨 Design System

- **Colors**: Blue (#3B82F6) and White (#FFFFFF)
- **Style**: Clean, modern, Apple/Google-inspired
- **Charts**: Line and bar charts with Recharts
- **Responsive**: Mobile-first design

## 🛠 Development

### Backend
```bash
cd backend
npm run dev          # Development with nodemon
npm start            # Production
npm run seed         # Seed database
```

### Frontend
```bash
cd frontend
npm run dev          # Development
npm run build        # Build for production
npm start            # Production server
```

## 📝 License

MIT License - Feel free to use for educational purposes.

## 👨‍💻 Support

For issues or questions, please create an issue in the repository.

---

Built with ❤️ for reducing food waste in canteens
