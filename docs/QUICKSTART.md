# Quick Start Guide - C-FWMS

Get the Canteen Food Waste Management System running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL 14+ installed
- Both servers must be available

---

## 🚀 Fast Setup (Windows PowerShell)

### Step 1: Create Database (30 seconds)
```powershell
# Connect to PostgreSQL
psql -U postgres

# In PostgreSQL prompt, run:
CREATE DATABASE cfwms;
\q
```

### Step 2: Setup Backend (2 minutes)
```powershell
# Navigate to backend
cd e:\dbms\C-FWMS\backend

# Install dependencies
npm install

# Create .env file
@"
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/cfwms"
JWT_SECRET="cfwms-secret-key-2024"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV="development"
FRONTEND_URL="http://localhost:3000"
"@ | Out-File -FilePath .env -Encoding utf8

# IMPORTANT: Edit .env and replace YOUR_PASSWORD with your PostgreSQL password
notepad .env

# Setup database
npx prisma generate
npx prisma migrate dev --name init
npm run seed

# Start backend
npm run dev
```

Backend should now be running on http://localhost:5000

### Step 3: Setup Frontend (2 minutes)

**Open a NEW PowerShell window:**

```powershell
# Navigate to frontend
cd e:\dbms\C-FWMS\frontend

# Install dependencies
npm install

# Create .env.local file
"NEXT_PUBLIC_API_URL=http://localhost:5000/api" | Out-File -FilePath .env.local -Encoding utf8

# Start frontend
npm run dev
```

Frontend should now be running on http://localhost:3000

---

## 🎉 Access the System

1. Open browser: **http://localhost:3000**

2. Login with demo credentials:

**Admin:**
- Email: `admin@canteen.com`
- Password: `admin123`

**Staff:**
- Email: `staff@canteen.com`
- Password: `staff123`

---

## ✅ Verify Installation

### Test Backend
```powershell
curl http://localhost:5000/health
```

Expected output:
```json
{"success":true,"message":"Server is running","timestamp":"..."}
```

### Test Frontend
Open http://localhost:3000 - you should see the login page

---

## 📊 Quick Tour

### 1. Dashboard
- View today's statistics
- See waste trends (last 7 days)
- Check low stock alerts

### 2. Menu Management
- Click "Menu Items" in sidebar
- Add a new item (Admin only)
- Edit or delete existing items

### 3. Daily Operations
- **Preparation**: Log food prepared for each meal
- **Consumption**: Record how much was consumed
- **Waste**: Log leftovers (auto-calculates waste %)

### 4. Inventory
- Track raw materials
- Update stock quantities
- Monitor low stock alerts

### 5. Reports
- View top wasted items
- Monthly waste summary
- Demand predictions

---

## 🛠 Common Commands

### Backend
```powershell
cd backend

# Start development server
npm run dev

# View database in browser
npx prisma studio

# Reset database
npx prisma migrate reset

# Seed fresh data
npm run seed
```

### Frontend
```powershell
cd frontend

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Database
```powershell
# Connect to database
psql -U postgres -d cfwms

# View all tables
\dt

# View users
SELECT * FROM users;

# View today's preparations
SELECT * FROM daily_preparation WHERE date = CURRENT_DATE;
```

---

## 🔥 Quick Test Workflow

### Test Complete Flow:

1. **Login** as admin@canteen.com

2. **Add Menu Item**
   - Go to Menu Items
   - Click "+ Add Item"
   - Name: "Pav Bhaji"
   - Category: "Main Course"
   - Calories: 300
   - Save

3. **Add Preparation**
   - Go to Preparation
   - Click "+ Add Preparation"
   - Meal: Lunch
   - Item: Pav Bhaji
   - Date: Today
   - Quantity: 30 kg
   - Save

4. **Add Consumption**
   - Go to Consumption
   - Click "+ Add Consumption"
   - Select the preparation you just added
   - Students: 150
   - Quantity Consumed: 27 kg
   - Save

5. **Log Waste**
   - Go to Waste Log
   - Click "+ Log Waste"
   - Select the preparation
   - Leftover: 3 kg
   - Notes: "Good demand"
   - Save
   - ✅ System auto-calculates: Waste = 10%

6. **View Dashboard**
   - Go back to Dashboard
   - See updated statistics
   - Check waste trend chart

7. **Check Reports**
   - Go to Reports
   - View predictions
   - See top wasted items
   - Review monthly summary

---

## 🐛 Quick Troubleshooting

### Backend won't start
```powershell
# Check if PostgreSQL is running
Get-Service postgresql*

# If not running:
Start-Service postgresql-x64-14

# Check if port 5000 is free
Get-NetTCPConnection -LocalPort 5000
```

### Frontend won't start
```powershell
# Clear Next.js cache
Remove-Item -Recurse -Force .next

# Reinstall dependencies
Remove-Item -Recurse -Force node_modules
npm install
```

### Database connection failed
1. Verify PostgreSQL password in backend/.env
2. Check DATABASE_URL format
3. Ensure database exists: `psql -U postgres -l | findstr cfwms`

### Can't login
1. Check if backend is running on port 5000
2. Verify seed data ran successfully: `psql -U postgres -d cfwms -c "SELECT * FROM users;"`
3. Try resetting database: `npx prisma migrate reset`

---

## 📚 Next Steps

### Learn More:
- Read full setup guide: `docs/SETUP.md`
- Explore API documentation: `docs/API.md`
- Check features list: `docs/FEATURES.md`

### Import Postman Collection:
1. Open Postman
2. Import `docs/C-FWMS-Postman-Collection.json`
3. Set `jwt_token` variable after login
4. Test all API endpoints

### Customize:
1. Change color theme in `frontend/tailwind.config.js`
2. Modify meal types in database
3. Add new menu categories
4. Adjust waste thresholds

---

## 🎯 Daily Usage Workflow

### Morning (7:00 AM)
1. Login to system
2. Check inventory for low stock
3. Plan today's menu

### Before Each Meal
1. Go to Preparation
2. Log quantities prepared
3. Update inventory if used

### After Each Meal
1. Go to Consumption
2. Record students served
3. Enter quantity consumed

### End of Day
1. Go to Waste Log
2. Record all leftovers
3. Add notes for high waste items
4. Review dashboard
5. Check predictions for tomorrow

### Weekly Review
1. Go to Reports
2. Review weekly waste trends
3. Identify top wasted items
4. Adjust preparation plans
5. Monitor inventory usage

---

## 💡 Pro Tips

1. **Use Predictions**: Check demand predictions before preparing food
2. **Track Patterns**: Notice which items consistently have waste
3. **Monitor Alerts**: Act on low stock alerts immediately
4. **Add Notes**: Document why waste occurred for future reference
5. **Regular Updates**: Keep inventory updated after each usage
6. **Review Trends**: Weekly review of dashboard helps identify patterns

---

## 🆘 Getting Help

### Resources:
- Full Documentation: `docs/` folder
- API Reference: `docs/API.md`
- Setup Guide: `docs/SETUP.md`
- Features List: `docs/FEATURES.md`

### Check Logs:
- Backend logs in terminal running `npm run dev`
- Frontend logs in browser console (F12)
- Database logs in Prisma Studio

---

## 🎊 You're All Set!

The system is now ready to help reduce food waste in your canteen!

**Key Features to Use Daily:**
✅ Dashboard for quick overview
✅ Daily preparation logging
✅ Consumption tracking
✅ Waste monitoring
✅ Inventory management
✅ Demand predictions

**Goal:** Reduce food waste by 30% using data-driven decisions!

---

Happy waste reduction! 🌱♻️
