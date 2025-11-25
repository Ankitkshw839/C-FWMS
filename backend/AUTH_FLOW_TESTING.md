# Authentication Flow Testing Guide

## New User Registration & Login Flow

### ✅ What's Been Fixed:

1. **Public Registration Enabled**
   - `/api/auth/register` is now public (no authentication required)
   - New users are automatically assigned STAFF role
   - Admin-only registration still available at `/api/auth/register-admin`

2. **Enhanced Validation**
   - Email normalization (lowercase, trimmed)
   - Name trimming
   - Duplicate email check
   - Password hashing with bcrypt (10 salt rounds)

3. **Login Improvements**
   - Email normalization for matching
   - Better error logging
   - Password verification against hashed passwords
   - JWT token generation with user data

4. **Database Storage**
   - Users stored in `users` table
   - Password stored as `passwordHash` (encrypted)
   - Unique email constraint enforced
   - Default role: STAFF

---

## Testing Steps:

### 1. Register a New User
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 3,
      "name": "Test User",
      "email": "test@example.com",
      "role": "STAFF"
    }
  }
}
```

### 2. Login with New User
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 3,
      "name": "Test User",
      "email": "test@example.com",
      "role": "STAFF"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Try Duplicate Registration (Should Fail)
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Another User",
  "email": "test@example.com",
  "password": "password456"
}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "User with this email already exists"
}
```

### 4. Try Wrong Password (Should Fail)
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "wrongpassword"
}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

## Frontend Integration:

### Signup Page (`/signup`)
- Form collects: name, email, password, confirmPassword
- Validates password match on frontend
- Sends to `/api/auth/register`
- On success: Redirects to `/login` with success message
- On error: Shows error message

### Login Page (`/login`)
- Form collects: email, password
- Sends to `/api/auth/login`
- On success: Stores token + user in localStorage, redirects to `/dashboard`
- On error: Shows error message

---

## Security Features:

✅ **Password Security**
- Passwords hashed with bcrypt (10 salt rounds)
- Never stored in plain text
- Never returned in API responses

✅ **Rate Limiting**
- Max 50 attempts per 15 minutes (development)
- Max 5 attempts per 15 minutes (production)

✅ **Email Validation**
- Unique constraint in database
- Format validation with Zod
- Normalized (lowercase, trimmed)

✅ **Role Management**
- Public signups → STAFF role
- Admin-only endpoint for creating ADMIN users
- JWT includes role for authorization

---

## Console Logs:

When users register/login, you'll see:
```
✅ New user registered: {
  id: 3,
  email: 'test@example.com',
  role: 'STAFF',
  name: 'Test User'
}

✅ Login successful: {
  email: 'test@example.com',
  role: 'STAFF',
  name: 'Test User'
}

❌ Login failed: User not found - nonexistent@example.com
❌ Login failed: Invalid password - test@example.com
```

---

## Database Verification:

Check if user was stored:
```sql
SELECT id, name, email, role, created_at 
FROM users 
WHERE email = 'test@example.com';
```

---

## Complete Flow:

1. User visits `/signup`
2. Fills form with name, email, password
3. Frontend sends POST to `/api/auth/register`
4. Backend validates data
5. Backend checks for duplicate email
6. Backend hashes password
7. Backend creates user in database with STAFF role
8. Backend returns success response
9. Frontend redirects to `/login`
10. User enters email and password
11. Frontend sends POST to `/api/auth/login`
12. Backend finds user by email
13. Backend verifies password hash
14. Backend generates JWT token
15. Backend returns user data + token
16. Frontend stores token in localStorage
17. Frontend redirects to `/dashboard`
18. User is now authenticated!

---

## Notes:

- Server auto-reloads on file changes
- All passwords are hashed (never plain text)
- JWT tokens expire after 7 days
- STAFF users have limited permissions
- Only ADMIN can create other ADMIN users
