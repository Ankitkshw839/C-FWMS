# Email OTP Verification Setup Guide

## ✅ Implementation Complete

The OTP email verification system has been successfully implemented for new user registration.

---

## 📋 Features Implemented

### Backend:
1. ✅ **Prisma Schema Updated** - Added OTP fields to User model
2. ✅ **Database Migration** - Created and applied migration
3. ✅ **Email Service** - Professional OTP email template
4. ✅ **OTP Controller Logic** - Registration, verification, and resend
5. ✅ **API Endpoints** - Three new routes added
6. ✅ **Login Protection** - Only verified users can login

### Frontend:
1. ✅ **Two-Step Signup** - Registration form + OTP verification
2. ✅ **OTP Input** - Clean 6-digit code entry
3. ✅ **Resend OTP** - Option to request new code
4. ✅ **Success/Error Messages** - User-friendly feedback

---

## 🔧 SMTP Configuration (REQUIRED)

### For Gmail (Recommended):

#### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account: https://myaccount.google.com/
2. Click **Security** in the left menu
3. Under "How you sign in to Google", click **2-Step Verification**
4. Follow the prompts to enable 2FA

#### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Select **Mail** as the app
3. Select **Other (Custom name)** as the device
4. Enter "C-FWMS" as the name
5. Click **Generate**
6. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)

#### Step 3: Update `.env` File
```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER="your-actual-email@gmail.com"
SMTP_PASS="abcd efgh ijkl mnop"
```

**⚠️ Important:**
- Remove spaces from app password: `abcdefghijklmnop`
- Use your real Gmail address for `SMTP_USER`
- Never commit `.env` to version control

---

## 📧 Alternative Email Providers

### Outlook/Hotmail:
```env
SMTP_HOST="smtp-mail.outlook.com"
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER="your-email@outlook.com"
SMTP_PASS="your-password"
```

### SendGrid (Production Recommended):
```env
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER="apikey"
SMTP_PASS="your-sendgrid-api-key"
```

### Mailtrap (Testing Only):
```env
SMTP_HOST="smtp.mailtrap.io"
SMTP_PORT=2525
SMTP_SECURE=false
SMTP_USER="your-mailtrap-username"
SMTP_PASS="your-mailtrap-password"
```

---

## 🔄 New Registration Flow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User Visits /signup                                      │
│    - Enters: Name, Email, Password                          │
│    - Clicks "Create Account"                                │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Backend Receives Registration                            │
│    - Validates email doesn't exist (or not verified)        │
│    - Generates 6-digit OTP (e.g., 123456)                   │
│    - Hashes password temporarily                            │
│    - Creates user with isVerified=false                     │
│    - Sets OTP expiry (10 minutes)                           │
│    - Sends OTP email                                        │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. User Receives Email                                      │
│    ┌───────────────────────────────────────────────────┐   │
│    │ 📧 Email Verification - C-FWMS                    │   │
│    │                                                   │   │
│    │ Hello [Name]!                                     │   │
│    │                                                   │   │
│    │ Your verification code is:                        │   │
│    │                                                   │   │
│    │      ┌────────────────┐                           │   │
│    │      │   1 2 3 4 5 6  │                           │   │
│    │      └────────────────┘                           │   │
│    │                                                   │   │
│    │ ⚠️ Expires in 10 minutes                          │   │
│    └───────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. User Enters OTP                                          │
│    - OTP input field appears on signup page                │
│    - Enters 6-digit code                                    │
│    - Clicks "Verify Email"                                  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Backend Verifies OTP                                     │
│    - Checks OTP matches                                     │
│    - Checks OTP not expired                                 │
│    - Updates: isVerified=true                               │
│    - Clears OTP data                                        │
│    - Returns success                                        │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. User Can Now Login                                       │
│    - Redirected to /login                                   │
│    - Enters email + password                                │
│    - Backend checks isVerified=true                         │
│    - Login successful → Security Key → Dashboard            │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔌 API Endpoints

### 1. Register (Send OTP)
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "email": "john@example.com",
    "message": "OTP sent to your email. Please verify to complete registration."
  }
}
```

### 2. Verify OTP
```http
POST /api/auth/verify-otp
Content-Type: application/json

{
  "email": "john@example.com",
  "otp": "123456"
}

Response:
{
  "success": true,
  "message": "Email verified successfully. You can now login.",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "STAFF"
    }
  }
}
```

### 3. Resend OTP
```http
POST /api/auth/resend-otp
Content-Type: application/json

{
  "email": "john@example.com"
}

Response:
{
  "success": true,
  "message": "OTP resent successfully",
  "data": {
    "message": "New OTP sent to your email"
  }
}
```

### 4. Login (Requires Verified Email)
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Error if not verified:
{
  "success": false,
  "message": "Please verify your email before logging in"
}
```

---

## 🧪 Testing the System

### Test Flow:
1. **Start backend**: `cd backend && npm run dev`
2. **Start frontend**: `cd frontend && npm run dev`
3. **Configure SMTP** in `backend/.env` (see above)
4. **Visit**: http://localhost:3000/signup
5. **Register** with real email address
6. **Check email** for OTP (check spam folder)
7. **Enter OTP** on verification page
8. **Login** at http://localhost:3000/login

### Testing Without Real Email:
Use **Mailtrap.io** (free testing SMTP):
1. Sign up at https://mailtrap.io
2. Go to "Email Testing" → "Inboxes"
3. Copy SMTP credentials
4. Update `.env` with Mailtrap settings
5. All emails appear in Mailtrap inbox (no real delivery)

---

## 🔒 Security Features

✅ **Password Hashing** - bcrypt with 10 salt rounds
✅ **OTP Expiry** - 10-minute validity
✅ **Email Normalization** - Lowercase + trim
✅ **Rate Limiting** - 50 requests/15min (auth routes)
✅ **Verification Check** - Login blocked until verified
✅ **OTP Cleanup** - Cleared after verification
✅ **Temporary Storage** - Unverified users can't login

---

## 📊 Database Schema

```sql
-- Users table with OTP fields
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR NOT NULL,
  email VARCHAR UNIQUE NOT NULL,
  password_hash VARCHAR,  -- Optional until verified
  role VARCHAR DEFAULT 'STAFF',
  is_verified BOOLEAN DEFAULT false,  -- Email verification status
  verification_otp VARCHAR,  -- 6-digit OTP code
  otp_expires_at TIMESTAMP,  -- OTP expiration
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🐛 Troubleshooting

### Problem: Email not sending
**Solution:**
1. Check `.env` SMTP credentials
2. For Gmail, ensure App Password is correct
3. Check backend console for email errors
4. Verify SMTP port is not blocked by firewall

### Problem: OTP expired
**Solution:**
- Click "Resend OTP" button
- Check email again (new 10-minute timer)

### Problem: "Email already exists"
**Solution:**
- Email might be registered but not verified
- Try registering again (will send new OTP)

### Problem: Login shows "Verify email" error
**Solution:**
- Complete OTP verification first
- Check database: `SELECT email, is_verified FROM users;`

---

## 🎯 Next Steps

### Optional Enhancements:
1. **Email Templates** - HTML/CSS styling improvements
2. **SMS OTP** - Alternative to email (Twilio)
3. **Email Reminders** - "Complete your registration"
4. **Admin Panel** - Manually verify users
5. **Password Reset** - Forgot password via email
6. **Email Change** - Reverify on email update

---

## 📞 Support

If you encounter issues:
1. Check backend logs: `cd backend && npm run dev`
2. Verify SMTP connection: Look for "✅ Email: Service initialized"
3. Test email send: Check for "✅ OTP sent to: email@example.com"
4. Database check: `npx prisma studio` → View users table

---

## ✅ Implementation Checklist

- [x] Prisma schema updated with OTP fields
- [x] Database migration created and applied
- [x] Email service with OTP template
- [x] Register endpoint sends OTP
- [x] Verify OTP endpoint activates account
- [x] Resend OTP endpoint
- [x] Login blocks unverified users
- [x] Frontend two-step signup form
- [x] OTP input component
- [x] Success/error messaging
- [ ] **Configure SMTP credentials** (YOU NEED TO DO THIS!)
- [ ] Test with real email
- [ ] Deploy to production

---

**🎉 System is ready! Just configure SMTP and test!**
