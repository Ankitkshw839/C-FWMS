# Security Key System Documentation

## Overview
A two-step authentication system has been implemented where users must verify their role-specific security key after initial login.

## Security Keys

### Administrator Key
- **Key**: `90012`
- **Role**: ADMIN
- **Access**: Full system access

### Staff Key
- **Key**: `21100`
- **Role**: STAFF
- **Access**: Limited staff permissions

## Authentication Flow

```
1. User enters email & password
   ↓
2. Login successful → JWT token generated
   ↓
3. Redirect to /verify-security
   ↓
4. User enters role-specific security key
   ↓
5. Backend validates key matches user's role
   ↓
6. Verification successful → Access granted to dashboard
```

## Implementation Details

### Frontend Changes

1. **New Page**: `/verify-security`
   - Professional split-screen design matching login page
   - Password input field for security key
   - Role-specific messaging (ADMIN/STAFF)
   - Logout option if user needs to switch accounts

2. **Login Flow Update**: `app/login/page.tsx`
   - After successful login, redirects to `/verify-security` instead of `/dashboard`
   - Clears any previous security verification

3. **Dashboard Protection**: `app/dashboard/layout.tsx`
   - Checks for `securityVerified` flag in localStorage
   - Redirects to `/verify-security` if not verified
   - Maintains existing authentication check

4. **Auth Service Update**: `lib/authService.ts`
   - Logout now clears `securityVerified` flag

### Backend Changes

1. **New Endpoint**: `POST /api/auth/verify-security-key`
   - **Authentication**: Required (JWT token)
   - **Body**: `{ "securityKey": "90012" }`
   - **Response**: 
     ```json
     {
       "success": true,
       "message": "Security key verified successfully",
       "data": {
         "verified": true,
         "user": { "id": 1, "name": "John", "email": "john@example.com", "role": "ADMIN" }
       }
     }
     ```

2. **Controller**: `authController.js`
   - New `verifySecurityKey()` function
   - Validates key against role-specific constants
   - Logs successful/failed verification attempts
   - Returns 401 for invalid keys

3. **Routes**: `authRoutes.js`
   - Added security verification route with authentication middleware

## Security Features

✅ **Two-Factor Verification**
- Password + Security Key required
- Role-specific keys prevent unauthorized access

✅ **Token-Based Authentication**
- JWT token required for security key verification
- Prevents API access without login

✅ **Session Management**
- Security verification tracked in localStorage
- Cleared on logout
- Required for dashboard access

✅ **Audit Logging**
- Console logs for verification attempts
- Tracks successful and failed verifications
- Includes user email, role, and attempted key

## Usage Examples

### Successful Admin Login
```bash
# Step 1: Login
POST /api/auth/login
{
  "email": "admin@example.com",
  "password": "admin123"
}
→ Redirects to /verify-security

# Step 2: Verify Security Key
POST /api/auth/verify-security-key
Authorization: Bearer <JWT_TOKEN>
{
  "securityKey": "90012"
}
→ Returns success, sets securityVerified=true
→ Redirects to /dashboard
```

### Successful Staff Login
```bash
# Step 1: Login
POST /api/auth/login
{
  "email": "staff@example.com",
  "password": "staff123"
}
→ Redirects to /verify-security

# Step 2: Verify Security Key
POST /api/auth/verify-security-key
Authorization: Bearer <JWT_TOKEN>
{
  "securityKey": "21100"
}
→ Returns success, sets securityVerified=true
→ Redirects to /dashboard
```

### Failed Verification (Wrong Key)
```bash
POST /api/auth/verify-security-key
Authorization: Bearer <JWT_TOKEN>
{
  "securityKey": "12345"
}
→ Returns 401: "Invalid security key for your role"
```

## Console Logs

### Successful Verification
```
✅ Security key verified: {
  email: 'admin@example.com',
  role: 'ADMIN',
  name: 'Admin User'
}
```

### Failed Verification
```
❌ Security key verification failed: {
  email: 'staff@example.com',
  role: 'STAFF',
  attemptedKey: '90012'
}
```

## Security Considerations

1. **Key Storage**: Security keys are hardcoded in backend (SECURITY_KEYS constant)
2. **Key Transmission**: Keys sent via HTTPS POST (secure in production)
3. **Key Format**: 5-digit numeric strings
4. **Key Validation**: Server-side only, no client-side key storage
5. **Session Persistence**: Verification flag cleared on logout

## Future Enhancements

- [ ] Move security keys to environment variables
- [ ] Add key rotation mechanism
- [ ] Implement rate limiting on verification attempts
- [ ] Add email notification on failed verification attempts
- [ ] Support for temporary/one-time keys
- [ ] Admin interface to manage security keys

## Testing Checklist

- [ ] ADMIN user can verify with key `90012`
- [ ] STAFF user can verify with key `21100`
- [ ] ADMIN user cannot verify with STAFF key
- [ ] STAFF user cannot verify with ADMIN key
- [ ] Invalid keys return error message
- [ ] Dashboard redirects to verification if not verified
- [ ] Logout clears verification status
- [ ] Console logs show verification attempts

