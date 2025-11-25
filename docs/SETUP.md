# Setup Instructions - C-FWMS

Complete step-by-step guide to set up the Canteen Food Waste Management System.

## Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** v18 or higher ([Download](https://nodejs.org/))
- **PostgreSQL** v14 or higher ([Download](https://www.postgresql.org/download/))
- **Git** (optional, for cloning)
- **npm** or **yarn** package manager

Verify installations:
```powershell
node --version
npm --version
psql --version
```

---

## Step 1: PostgreSQL Database Setup

### Windows Setup

1. **Install PostgreSQL** (if not already installed)
   - Download from https://www.postgresql.org/download/windows/
   - Run the installer
   - Set a password for the `postgres` user (remember this!)
   - Default port: 5432

2. **Create Database**

Open PowerShell and connect to PostgreSQL:
```powershell
psql -U postgres
```

Enter your PostgreSQL password when prompted.

Create the database:
```sql
CREATE DATABASE cfwms;
\q
```

### Verify Database Creation
```powershell
psql -U postgres -d cfwms -c "SELECT version();"
```

---

## Step 2: Backend Setup

### Navigate to Backend Directory
```powershell
cd e:\dbms\C-FWMS\backend
```

### Install Dependencies
```powershell
npm install
```

This will install:
- Express.js
- Prisma ORM
- JWT authentication
- bcryptjs for password hashing
- Zod for validation
- And other dependencies

### Configure Environment Variables

Create `.env` file from example:
```powershell
Copy-Item .env.example .env
```

Edit `.env` file with your settings:
```powershell
notepad .env
```

Update the following:
```env
# Database Configuration
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/cfwms"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"

# Server Configuration
PORT=5000
NODE_ENV="development"

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:3000"
```

**Important:** Replace `YOUR_PASSWORD` with your PostgreSQL password!

### Initialize Prisma

Generate Prisma Client:
```powershell
npx prisma generate
```

Create database tables:
```powershell
npx prisma migrate dev --name init
```

This will:
- Create all tables with proper schema
- Set up foreign keys and constraints
- Initialize the database structure

### Seed Database with Sample Data
```powershell
npm run seed
```

This creates:
- 2 users (Admin & Staff)
- 4 meal types (Breakfast, Lunch, Snacks, Dinner)
- 20 menu items
- 14 inventory items
- 10 days of sample preparation, consumption, and waste data

**Default Login Credentials:**
- Admin: `admin@canteen.com` / `admin123`
- Staff: `staff@canteen.com` / `staff123`

### Start Backend Server
```powershell
npm run dev
```

Server should start on http://localhost:5000

Test the health endpoint:
```powershell
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Step 3: Frontend Setup

### Open New PowerShell Window

Keep the backend running, open a new PowerShell window.

### Navigate to Frontend Directory
```powershell
cd e:\dbms\C-FWMS\frontend
```

### Install Dependencies
```powershell
npm install
```

This will install:
- Next.js 14
- React 18
- Tailwind CSS
- Recharts for analytics
- Axios for API calls
- TypeScript

### Configure Environment Variables

Create `.env.local` file:
```powershell
Copy-Item .env.example .env.local
```

Edit if needed (default should work):
```powershell
notepad .env.local
```

Content:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Start Frontend Development Server
```powershell
npm run dev
```

Frontend should start on http://localhost:3000

---

## Step 4: Access the Application

### Open Your Browser

Navigate to: **http://localhost:3000**

You should see the login page.

### Login with Demo Credentials

**Admin Access:**
- Email: `admin@canteen.com`
- Password: `admin123`

**Staff Access:**
- Email: `staff@canteen.com`
- Password: `staff123`

---

## Step 5: Explore the System

After logging in, you'll see the dashboard with:

1. **Dashboard** - Overview with charts and stats
2. **Menu Items** - Manage food items (Add/Edit/Delete)
3. **Preparation** - Log daily food preparation
4. **Consumption** - Track student consumption
5. **Waste Log** - Record leftover food
6. **Inventory** - Manage raw materials
7. **Reports** - Analytics and predictions

---

## Troubleshooting

### Backend Issues

**Error: Database connection failed**
```
Solution: Check DATABASE_URL in .env file
Verify PostgreSQL is running: Get-Service postgresql*
```

**Error: Port 5000 already in use**
```
Solution: Change PORT in .env to another port (e.g., 5001)
Or kill the process using port 5000
```

**Error: Prisma migration failed**
```
Solution: 
1. Drop and recreate database
   psql -U postgres -c "DROP DATABASE cfwms;"
   psql -U postgres -c "CREATE DATABASE cfwms;"
2. Run migrations again
   npx prisma migrate dev --name init
```

### Frontend Issues

**Error: Cannot connect to backend**
```
Solution: 
1. Ensure backend is running on port 5000
2. Check NEXT_PUBLIC_API_URL in .env.local
3. Clear browser cache and reload
```

**Error: Module not found**
```
Solution: 
1. Delete node_modules folder
2. Run: npm install
```

**Error: Port 3000 already in use**
```
Solution: 
1. Kill the process: Stop-Process -Name node -Force
2. Or start on different port: npm run dev -- -p 3001
```

### Database Issues

**Error: Authentication failed for user "postgres"**
```
Solution: Reset PostgreSQL password
1. Open pgAdmin
2. Right-click on PostgreSQL server → Properties
3. Connection → Update password
```

**Error: relation "users" does not exist**
```
Solution: Run migrations
npx prisma migrate dev --name init
```

---

## Development Tools

### Prisma Studio
Visual database editor:
```powershell
cd backend
npx prisma studio
```
Opens on http://localhost:5555

### View Logs

**Backend logs:**
```powershell
# In backend directory
npm run dev
# Shows all API requests and database queries
```

**Frontend logs:**
```powershell
# In frontend directory
npm run dev
# Check browser console for frontend logs
```

### Database Queries

Connect to database:
```powershell
psql -U postgres -d cfwms
```

Useful queries:
```sql
-- View all users
SELECT * FROM users;

-- View today's preparations
SELECT * FROM daily_preparation WHERE date = CURRENT_DATE;

-- View waste statistics
SELECT 
  item_name, 
  AVG(waste_percent) as avg_waste 
FROM waste_log 
GROUP BY item_name 
ORDER BY avg_waste DESC;

-- Check inventory status
SELECT * FROM inventory WHERE stock_quantity <= min_threshold;
```

---

## Production Deployment

### Environment Variables for Production

Update `.env` files with production values:

**Backend `.env`:**
```env
DATABASE_URL="postgresql://user:pass@production-db:5432/cfwms"
JWT_SECRET="use-a-very-strong-secret-key-here"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV="production"
FRONTEND_URL="https://your-domain.com"
```

**Frontend `.env.local`:**
```env
NEXT_PUBLIC_API_URL=https://api.your-domain.com/api
```

### Build for Production

**Backend:**
```powershell
cd backend
npm install --production
npm start
```

**Frontend:**
```powershell
cd frontend
npm run build
npm start
```

### Process Manager (PM2)

Install PM2:
```powershell
npm install -g pm2
```

Start applications:
```powershell
# Backend
cd backend
pm2 start src/server.js --name cfwms-backend

# Frontend
cd frontend
pm2 start npm --name cfwms-frontend -- start
```

---

## Backup and Restore

### Backup Database
```powershell
pg_dump -U postgres -d cfwms -F c -f cfwms_backup.dump
```

### Restore Database
```powershell
pg_restore -U postgres -d cfwms -c cfwms_backup.dump
```

---

## Updating the System

### Pull Latest Changes
```powershell
git pull origin main
```

### Update Backend
```powershell
cd backend
npm install
npx prisma migrate deploy
npm run seed
```

### Update Frontend
```powershell
cd frontend
npm install
npm run build
```

---

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation in `docs/API.md`
3. Check application logs
4. Verify all environment variables

---

## Quick Commands Reference

```powershell
# Start PostgreSQL (if not auto-starting)
Start-Service postgresql-x64-14

# Backend commands
cd backend
npm install          # Install dependencies
npm run dev          # Start development server
npm run seed         # Seed database
npx prisma studio    # Open database GUI

# Frontend commands
cd frontend
npm install          # Install dependencies
npm run dev          # Start development server
npm run build        # Build for production

# Database commands
psql -U postgres -d cfwms           # Connect to database
npx prisma migrate dev              # Run migrations
npx prisma migrate reset            # Reset database
```

---

✅ **Setup Complete!** Your Canteen Food Waste Management System is ready to use.
