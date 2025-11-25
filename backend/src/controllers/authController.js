/**
 * Authentication Controller
 * Handles user login and registration
 */

const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const { generateToken } = require('../config/jwt');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return errorResponse(res, 'Email and password are required', 400);
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      console.log('❌ Login failed: User not found -', email);
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Check if email is verified
    if (!user.isVerified) {
      console.log('❌ Login failed: Email not verified -', email);
      return errorResponse(res, 'Please verify your email before logging in', 403);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      console.log('❌ Login failed: Invalid password -', email);
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    console.log('✅ Login successful:', {
      email: user.email,
      role: user.role,
      name: user.name
    });

    // Return user data and token
    return successResponse(res, {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    }, 'Login successful');
  } catch (error) {
    console.error('❌ Login error:', error);
    next(error);
  }
};

/**
 * Register new user - Step 1: Send OTP
 * POST /api/auth/register (public)
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return errorResponse(res, 'Name, email, and password are required', 400);
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists and is verified
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser && existingUser.isVerified) {
      return errorResponse(res, 'User with this email already exists', 409);
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // OTP expires in 10 minutes
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Hash password (to store temporarily)
    const passwordHash = await bcrypt.hash(password, 10);

    // Create or update user with OTP (not verified yet)
    const user = await prisma.user.upsert({
      where: { email: normalizedEmail },
      update: {
        name: name.trim(),
        passwordHash,
        verificationOTP: otp,
        otpExpiresAt,
        isVerified: false,
      },
      create: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        verificationOTP: otp,
        otpExpiresAt,
        isVerified: false,
        role: 'STAFF',
      },
    });

    // Send OTP email
    const emailService = require('../services/emailService');
    let emailSent = false;
    try {
      const emailResult = await emailService.sendOTPVerification(normalizedEmail, name.trim(), otp);
      if (emailResult.success) {
        console.log('✅ OTP sent to:', normalizedEmail, '| OTP:', otp);
        emailSent = true;
      } else {
        console.error('❌ Failed to send OTP email:', emailResult.message);
      }
    } catch (emailError) {
      console.error('❌ Exception sending OTP email:', emailError.message);
    }

    console.log('✅ Registration initiated:', {
      email: user.email,
      name: user.name,
      otp: otp,
      otpExpires: otpExpiresAt,
      emailSent: emailSent
    });

    return successResponse(res, {
      email: user.email,
      message: emailSent 
        ? 'OTP sent to your email. Please verify to complete registration.' 
        : 'Account created. Please use resend OTP if you didn\'t receive the email.',
      emailSent: emailSent,
    }, 'OTP sent successfully', 201);
  } catch (error) {
    console.error('❌ Registration error:', error);
    next(error);
  }
};

/**
 * Verify OTP - Step 2: Activate account
 * POST /api/auth/verify-otp
 */
const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    // Validate required fields
    if (!email || !otp) {
      return errorResponse(res, 'Email and OTP are required', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (user.isVerified) {
      return errorResponse(res, 'Email already verified', 400);
    }

    // Check if OTP matches
    if (user.verificationOTP !== otp.trim()) {
      console.log('❌ Invalid OTP attempt:', {
        email: normalizedEmail,
        provided: otp.trim(),
        expected: user.verificationOTP
      });
      return errorResponse(res, 'Invalid OTP', 401);
    }

    // Check if OTP expired
    if (new Date() > user.otpExpiresAt) {
      console.log('❌ Expired OTP:', {
        email: normalizedEmail,
        expiredAt: user.otpExpiresAt
      });
      return errorResponse(res, 'OTP has expired. Please request a new one.', 401);
    }

    // Verify user - clear OTP
    const verifiedUser = await prisma.user.update({
      where: { email: normalizedEmail },
      data: {
        isVerified: true,
        verificationOTP: null,
        otpExpiresAt: null,
      },
    });

    console.log('✅ Email verified successfully:', {
      email: verifiedUser.email,
      name: verifiedUser.name,
      role: verifiedUser.role
    });

    return successResponse(res, {
      user: {
        id: verifiedUser.id,
        name: verifiedUser.name,
        email: verifiedUser.email,
        role: verifiedUser.role,
      },
    }, 'Email verified successfully. You can now login.');
  } catch (error) {
    console.error('❌ OTP verification error:', error);
    next(error);
  }
};

/**
 * Resend OTP
 * POST /api/auth/resend-otp
 */
const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return errorResponse(res, 'Email is required', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (user.isVerified) {
      return errorResponse(res, 'Email already verified', 400);
    }

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Update OTP
    await prisma.user.update({
      where: { email: normalizedEmail },
      data: {
        verificationOTP: otp,
        otpExpiresAt,
      },
    });

    // Send OTP email
    const emailService = require('../services/emailService');
    try {
      const emailResult = await emailService.sendOTPVerification(normalizedEmail, user.name, otp);
      if (emailResult.success) {
        console.log('✅ OTP resent to:', normalizedEmail, '| OTP:', otp);
      } else {
        console.error('❌ Failed to resend OTP email:', emailResult.message);
        return errorResponse(res, 'Failed to send OTP email. Please try again.', 500);
      }
    } catch (emailError) {
      console.error('❌ Exception resending OTP email:', emailError.message);
      return errorResponse(res, 'Failed to send OTP email. Please try again.', 500);
    }

    return successResponse(res, {
      message: 'New OTP sent to your email',
      otp: process.env.NODE_ENV === 'development' ? otp : undefined, // Show OTP in dev mode
    }, 'OTP resent successfully');
  } catch (error) {
    console.error('❌ Resend OTP error:', error);
    next(error);
  }
};

/**
 * Verify security key
 * POST /api/auth/verify-security-key
 */
const verifySecurityKey = async (req, res, next) => {
  try {
    const { securityKey, role } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!securityKey) {
      return errorResponse(res, 'Security key is required', 400);
    }

    if (!role) {
      return errorResponse(res, 'Role selection is required', 400);
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, role: true, name: true },
    });

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    // Define security keys based on role
    const SECURITY_KEYS = {
      ADMIN: '90012',
      STAFF: '21100',
    };

    // Verify security key matches selected role
    const expectedKey = SECURITY_KEYS[role];
    
    if (securityKey.trim() !== expectedKey) {
      console.log('❌ Security key verification failed:', {
        email: user.email,
        selectedRole: role,
        attemptedKey: securityKey
      });
      return errorResponse(res, `Invalid security key for ${role} role`, 401);
    }

    // Update user role if different from selected role
    if (user.role !== role) {
      await prisma.user.update({
        where: { id: userId },
        data: { role: role },
      });
      
      console.log('✅ User role updated:', {
        email: user.email,
        oldRole: user.role,
        newRole: role
      });
    }

    console.log('✅ Security key verified:', {
      email: user.email,
      role: role,
      name: user.name
    });

    return successResponse(res, {
      verified: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: role,
      },
    }, 'Security key verified successfully');
  } catch (error) {
    console.error('❌ Security verification error:', error);
    next(error);
  }
};

module.exports = {
  login,
  register,
  verifyOTP,
  resendOTP,
  verifySecurityKey,
};
