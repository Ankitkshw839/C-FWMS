/**
 * Authentication Routes
 * /api/auth
 */

const express = require('express');
const router = express.Router();
const { login, register, verifyOTP, resendOTP, verifySecurityKey } = require('../controllers/authController');
const { validate, loginSchema, registerSchema } = require('../utils/validation');
const { authenticate, isAdmin } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

// POST /api/auth/login - Login (with rate limiting)
router.post('/login', authLimiter, validate(loginSchema), login);

// POST /api/auth/register - Register new user and send OTP (public access with rate limiting)
router.post('/register', authLimiter, validate(registerSchema), register);

// POST /api/auth/verify-otp - Verify OTP and activate account (public access with rate limiting)
router.post('/verify-otp', authLimiter, verifyOTP);

// POST /api/auth/resend-otp - Resend OTP (public access with rate limiting)
router.post('/resend-otp', authLimiter, resendOTP);

// POST /api/auth/register-admin - Register new user by admin (Admin only)
router.post('/register-admin', authLimiter, authenticate, isAdmin, validate(registerSchema), register);

// POST /api/auth/verify-security-key - Verify role-based security key (requires authentication)
router.post('/verify-security-key', authenticate, verifySecurityKey);

module.exports = router;
