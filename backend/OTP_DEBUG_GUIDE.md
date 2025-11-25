# OTP Email Debugging Guide

## ✅ Email Service Test Results

The email service is working correctly! Test email was sent successfully.

## 🔍 Troubleshooting Steps

### 1. Check Email Inbox
- **Primary Inbox**: ankithalder007@gmail.com
- **Spam/Junk Folder**: Gmail sometimes filters automated emails
- **Promotions Tab**: Check if Gmail categorized it there
- **Social Tab**: Sometimes ends up here

### 2. Check Backend Console
When you register a user, you should see:
```
✅ Registration initiated: {
  email: 'user@example.com',
  name: 'User Name',
  otp: '123456',
  otpExpires: 2024-11-20T12:35:00.000Z,
  emailSent: true
}
✅ OTP sent to: user@example.com | OTP: 123456
```

If you see `emailSent: false`, there's an issue with email sending.

### 3. Restart Backend Server
After configuring SMTP, always restart:
```bash
cd backend
npm run dev
```

Look for this on startup:
```
✅ Email: Service initialized
```

### 4. Test Email Manually
Run the test script:
```bash
cd backend
node test-email.js
```

Should see:
```
✅ SMTP connection successful!
✅ Test email sent successfully!
```

### 5. Common Issues & Solutions

#### Issue: "Email service not initialized"
**Solution:**
- Check `.env` file has all SMTP variables
- Restart backend server
- Run `node test-email.js` to verify

#### Issue: "Authentication failed"
**Solution:**
- Gmail: Use App Password, not regular password
- Enable 2FA first: https://myaccount.google.com/security
- Generate App Password: https://myaccount.google.com/apppasswords
- Remove spaces from app password in `.env`

#### Issue: "Connection timeout"
**Solution:**
- Firewall blocking port 587
- Antivirus blocking SMTP
- Try port 465 with `SMTP_SECURE=true`

#### Issue: Email sent but not received
**Solution:**
- Check spam/junk folder
- Check Gmail filters
- Check "All Mail" folder
- Gmail might be blocking automated emails - check Gmail settings

### 6. Development Mode Benefits

In development mode, the OTP is now logged to console:
```
✅ OTP sent to: user@example.com | OTP: 123456
```

You can copy this OTP from console if email is delayed!

### 7. Gmail-Specific Tips

1. **Check "Less secure app access"** (if using regular password)
   - Not recommended - use App Password instead

2. **Check "Allow less secure apps"**
   - Go to: https://myaccount.google.com/lesssecureapps
   - Turn ON (only if App Password doesn't work)

3. **Check email forwarding**
   - Settings → Forwarding and POP/IMAP
   - Ensure IMAP is enabled

4. **Check blocked senders**
   - Settings → Filters and Blocked Addresses
   - Ensure your app isn't blocked

### 8. Alternative Testing Method

If Gmail is problematic, use Mailtrap for testing:

**Mailtrap Setup:**
1. Sign up: https://mailtrap.io (free)
2. Get SMTP credentials from inbox
3. Update `.env`:
```env
SMTP_HOST="sandbox.smtp.mailtrap.io"
SMTP_PORT=2525
SMTP_SECURE=false
SMTP_USER="your-mailtrap-user"
SMTP_PASS="your-mailtrap-pass"
```
4. All emails appear in Mailtrap inbox (no real delivery)

### 9. Quick Test Registration

1. Start backend: `cd backend && npm run dev`
2. Start frontend: `cd frontend && npm run dev`
3. Visit: http://localhost:3000/signup
4. Register with your email
5. Check backend console for OTP
6. Check email inbox (including spam)

### 10. Emergency OTP Retrieval

If email fails but user is created, check database:
```bash
cd backend
npx prisma studio
```

Navigate to `users` table and find the `verificationOTP` field.

---

## 📊 Current Configuration

```
SMTP Host: smtp.gmail.com
SMTP Port: 587
SMTP User: ankithalder007@gmail.com
SMTP Pass: ✅ Configured
```

**Status: ✅ Working** (test email sent successfully)

---

## 🎯 Next Steps

1. Restart backend server if not already running
2. Try registering a new user
3. Check backend console for OTP logs
4. Check email inbox (all folders)
5. Use OTP from console if email is delayed

---

## 💡 Pro Tip

**For Development:** The OTP is now visible in backend console logs, so even if email is delayed, you can still test the verification flow!

