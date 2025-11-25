# Student Portal Feature - Complete Guide

## 🎓 Overview

The C-FWMS now includes a **Student Portal** where students can:
- ✅ Register and login (no password needed - simple authentication)
- ⭐ Rate dishes with photos and reviews (1-5 stars)
- 📝 Submit complaints about food quality/hygiene with photo evidence
- 📜 Track their rating and complaint history
- 🏆 See their contributions displayed on the admin dashboard

---

## 🗄️ Database Schema

### New Tables Added:

#### 1. **students**
- `id` - Auto-increment primary key
- `name` - Student's full name
- `student_id` - Unique student ID/roll number
- `email` - Optional email address
- `phone` - Optional phone number
- `created_at`, `updated_at` - Timestamps

#### 2. **food_ratings**
- `id` - Auto-increment primary key
- `student_id` - Foreign key to students
- `dish_name` - Name of the dish rated
- `rating` - Rating (1-5 stars)
- `review` - Optional review text
- `photo_url` - Optional photo URL
- `date` - Date of rating
- `created_at` - Timestamp

#### 3. **complaints**
- `id` - Auto-increment primary key
- `student_id` - Foreign key to students
- `subject` - Complaint subject
- `description` - Detailed description
- `photo_url` - Optional photo evidence
- `status` - PENDING | IN_PROGRESS | RESOLVED | REJECTED
- `response` - Admin/Staff response
- `responded_by` - User ID who responded
- `responded_at` - Response timestamp
- `created_at`, `updated_at` - Timestamps

---

## 🔌 Backend API Endpoints

### Student Authentication:
- **POST** `/api/students/register` - Register new student (no password)
- **POST** `/api/students/login` - Login with student ID + name
- **GET** `/api/students/profile` - Get student profile (auth required)

### Ratings:
- **POST** `/api/students/ratings` - Submit food rating (auth required)
- **GET** `/api/students/ratings/top?limit=5&date=YYYY-MM-DD` - Get top-rated dishes
- **GET** `/api/students/ratings/all?date=YYYY-MM-DD&limit=20` - Get all ratings

### Complaints:
- **POST** `/api/students/complaints` - Submit complaint (auth required)
- **GET** `/api/students/complaints/my` - Get student's complaints (auth required)
- **GET** `/api/students/complaints/all?status=PENDING` - Get all complaints (admin/staff)
- **PUT** `/api/students/complaints/:id` - Update complaint status (admin/staff)

---

## 🎨 Frontend Pages

### 1. Student Signup: `/student-signup`
- Simple registration form
- Required: Name, Student ID
- Optional: Email, Phone
- No password needed
- Auto-login after registration

### 2. Student Login: `/student-login`
- Login with Student ID + Name
- No password verification
- Redirects to student dashboard

### 3. Student Dashboard: `/student-dashboard`
Three tabs:
- **⭐ Rate Food**: Submit ratings with photos
- **📝 Submit Complaint**: Report issues with evidence
- **📜 My History**: View past ratings and complaints with status

### 4. Admin Complaints Page: `/dashboard/complaints`
- View all student complaints
- Filter by status (Pending, In Progress, Resolved, Rejected)
- Respond to complaints
- Update complaint status
- View student details and photo evidence

### 5. Admin Dashboard Enhancement: `/dashboard`
- **New Section**: "Best Rated Dishes Today"
- Shows top 3 rated dishes with:
  - Dish photo (if uploaded)
  - Average rating (⭐ stars)
  - Number of ratings
  - Latest review
  - Student name

---

## 🚀 Usage Flow

### For Students:

#### Registration:
1. Visit: http://localhost:3000/student-login
2. Click "Register here"
3. Fill in:
   - Full Name: "John Doe"
   - Student ID: "CS2101"
   - Email (optional): "john@example.com"
   - Phone (optional): "+91 9876543210"
4. Click "Register"
5. Auto-redirected to Student Dashboard

#### Rating a Dish:
1. Login to Student Dashboard
2. Click "⭐ Rate Food" tab
3. Enter:
   - Dish Name: "Dal Fry"
   - Rating: 5 stars
   - Review: "Perfectly cooked and very tasty!"
   - Photo URL: Upload to Imgur/ImgBB, paste link
4. Click "Submit Rating"
5. Rating appears on admin dashboard if it's top-rated

#### Submitting Complaint:
1. Login to Student Dashboard
2. Click "📝 Submit Complaint" tab
3. Enter:
   - Subject: "Food quality issue"
   - Description: "The rice was undercooked today"
   - Photo: (optional) Evidence photo URL
4. Click "Submit Complaint"
5. Track status in "My History" tab

### For Admin/Staff:

#### Managing Complaints:
1. Login to admin dashboard
2. Click "Complaints" in navigation
3. Filter complaints by status
4. Click "Manage" on any complaint
5. Update:
   - Status: Pending → In Progress → Resolved
   - Response: "We've addressed this issue..."
6. Click "Update Complaint"
7. Student sees response in their dashboard

#### Viewing Best Dishes:
1. Login to admin dashboard
2. View "Best Rated Dishes Today" section
3. See top 3 dishes with:
   - Photos from students
   - Average ratings
   - Student reviews

---

## 📸 Photo Upload Instructions

Since we don't have direct file upload yet, students should:

### Option 1: Imgur (Free)
1. Go to https://imgur.com/upload
2. Upload photo (no account needed)
3. Right-click image → Copy Image Address
4. Paste in "Photo URL" field
5. Example: `https://i.imgur.com/abc123.jpg`

### Option 2: ImgBB (Free)
1. Go to https://imgbb.com/upload
2. Upload photo
3. Copy "Direct link"
4. Paste in "Photo URL" field
5. Example: `https://i.ibb.co/xyz789/dish.jpg`

---

## 🔒 Security Features

### Student Authentication:
- **Simple Login**: Student ID + Name (no password)
- **JWT Token**: 7-day expiry
- **Role-Based**: Students can't access admin features
- **Protected Routes**: All API endpoints require authentication

### Data Validation:
- Rating must be 1-5
- Required fields enforced
- SQL injection prevention
- XSS protection

---

## 📊 Analytics & Insights

### For Admin Dashboard:
- **Top Rated Dishes**: See what students love
- **Complaint Statistics**: Track issues by status
- **Student Engagement**: Total ratings & complaints
- **Photo Gallery**: Visual feedback from students

### Complaint Status Tracking:
- **PENDING** (Yellow): New complaint, needs attention
- **IN_PROGRESS** (Blue): Being investigated
- **RESOLVED** (Green): Issue fixed
- **REJECTED** (Red): Not valid/actionable

---

## 🎯 Testing the Feature

### Test Scenario 1: Student Registration & Rating
```bash
# 1. Open browser
http://localhost:3000/student-signup

# 2. Register student
Name: Test Student
Student ID: TEST001

# 3. Rate a dish
Dish: Dal Makhani
Rating: 5 stars
Review: "Best dal ever!"

# 4. Check admin dashboard
http://localhost:3000/dashboard
→ Should see "Dal Makhani" in Best Rated section
```

### Test Scenario 2: Complaint Submission & Resolution
```bash
# 1. Student submits complaint
Subject: "Hygiene issue"
Description: "Tables were not cleaned"
Photo: (upload to Imgur)

# 2. Admin views complaint
http://localhost:3000/dashboard/complaints
→ Filter: Pending
→ Click "Manage"

# 3. Admin responds
Status: In Progress
Response: "We're addressing this immediately"
→ Click Update

# 4. Student checks status
http://localhost:3000/student-dashboard
→ My History → Complaints
→ Status: IN_PROGRESS
→ Response visible
```

---

## 🛠️ Database Migration Applied

Migration: `20251125032454_add_student_ratings_complaints`

**Tables Created:**
- ✅ students
- ✅ food_ratings
- ✅ complaints

**Status:** ✅ Database is in sync with schema

---

## 🎨 UI Design

### Student Portal:
- **Color Scheme**: Cyan-Teal gradient
- **Layout**: Clean, mobile-friendly tabs
- **Icons**: Emoji + SVG icons
- **Forms**: Large input fields, clear labels

### Admin Complaints Page:
- **Status Badges**: Color-coded (Yellow/Blue/Green/Red)
- **Filters**: Quick status filtering
- **Modal**: Full-screen complaint management
- **Cards**: Organized complaint display

### Best Dishes Display:
- **Gradient Background**: Yellow-Orange
- **Photo Gallery**: Grid layout
- **Star Ratings**: Visual ⭐ display
- **Reviews**: Quoted text with student attribution

---

## 🚀 Next Steps (Future Enhancements)

### Phase 1: File Upload
- Direct photo upload (no external URLs)
- Image compression and optimization
- Photo gallery for dishes

### Phase 2: Advanced Features
- **Dish Voting**: Students vote for menu items
- **Nutritional Info**: Display calories, allergens
- **Favorites**: Students mark favorite dishes
- **Push Notifications**: Alert on complaint status

### Phase 3: Analytics
- **Sentiment Analysis**: Analyze review text
- **Trend Charts**: Rating trends over time
- **Heatmaps**: Popular dishes by day/time
- **Export Reports**: PDF/Excel complaint reports

---

## 📋 Summary

### What's Working:
✅ Student registration (simple, no password)
✅ Student login (ID + Name verification)
✅ Food rating system (1-5 stars)
✅ Photo sharing via URLs
✅ Complaint submission with evidence
✅ Admin complaint management
✅ Best dishes display on dashboard
✅ Status tracking and responses
✅ Student history view

### Access Points:
- **Student Portal**: http://localhost:3000/student-login
- **Student Signup**: http://localhost:3000/student-signup
- **Admin Dashboard**: http://localhost:3000/dashboard
- **Complaints Management**: http://localhost:3000/dashboard/complaints

### Quick Start Commands:
```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm run dev
```

---

## 🎉 Feature Complete!

The student portal is fully functional and integrated with the admin dashboard. Students can now actively participate in improving canteen food quality through ratings and complaints! 🍽️⭐

