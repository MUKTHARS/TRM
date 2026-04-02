import { Router } from 'express';
import { AuthController } from '@/controllers/auth.controller';
import { authenticate } from '@/middleware/auth';
import { validateBody, validateParams } from '@/middleware/validation';
import { authRateLimit, passwordResetRateLimit } from '@/middleware/security';
import { logAuditEvent } from '@/config/logger';
import {
  registerSchema,
  loginSchema,
  passwordResetRequestSchema,
  passwordResetConfirmSchema,
  changePasswordSchema,
  refreshTokenSchema,
  emailVerificationSchema,
  resendEmailVerificationSchema,
  verifyOTPSchema,
  resendOTPSchema,
} from '@/validators/auth.validator';

const router = Router();

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register',
  authRateLimit,
  validateBody(registerSchema),
  async (req, res, next) => {
    await logAuditEvent({
      userId: req.body.email || 'anonymous',
      action: 'REGISTER_ATTEMPT',
      resource: 'auth',
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      details: { route: '/auth/register', method: req.method },
    });
    next();
  },
  AuthController.register,
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login',
  authRateLimit,
  validateBody(loginSchema),
  async (req, res, next) => {
    await logAuditEvent({
      userId: req.body.email || 'anonymous',
      action: 'LOGIN_ATTEMPT',
      resource: 'auth',
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      details: { route: '/auth/login', method: req.method },
    });
    next();
  },
  AuthController.login,
);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh', AuthController.refreshToken);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user
 * @access  Public
 */
router.post('/logout', AuthController.logout);

/**
 * @route   POST /api/v1/auth/logout-all
 * @desc    Logout user from all devices
 * @access  Private
 */
router.post('/logout-all', authenticate, AuthController.logoutAll);

/**
 * @route   POST /api/v1/auth/password-reset/request
 * @desc    Request password reset
 * @access  Public
 */
router.post(
  '/password-reset/request',
  passwordResetRateLimit,
  validateBody(passwordResetRequestSchema),
  AuthController.requestPasswordReset,
);

/**
 * @route   POST /api/v1/auth/password-reset/confirm
 * @desc    Confirm password reset
 * @access  Public
 */
router.post(
  '/password-reset/confirm',
  validateBody(passwordResetConfirmSchema),
  AuthController.confirmPasswordReset,
);

/**
 * @route   POST /api/v1/auth/change-password
 * @desc    Change password
 * @access  Private
 */
router.post(
  '/change-password',
  authenticate,
  validateBody(changePasswordSchema),
  AuthController.changePassword,
);

/**
 * @route   GET /api/v1/auth/verify-email/:token
 * @desc    Verify email address
 * @access  Public
 */
router.get(
  '/verify-email/:token',
  validateParams(emailVerificationSchema),
  AuthController.verifyEmail,
);

/**
 * @route   POST /api/v1/auth/resend-verification
 * @desc    Resend email verification (legacy - uses OTP now)
 * @access  Public
 */
router.post(
  '/resend-verification',
  validateBody(resendEmailVerificationSchema),
  AuthController.resendEmailVerification,
);

/**
 * @route   POST /api/v1/auth/verify-otp
 * @desc    Verify email with OTP
 * @access  Public
 */
router.post(
  '/verify-otp',
  validateBody(verifyOTPSchema),
  AuthController.verifyEmailOTP,
);

/**
 * @route   POST /api/v1/auth/resend-otp
 * @desc    Resend email OTP
 * @access  Public
 */
router.post(
  '/resend-otp',
  authRateLimit,
  validateBody(resendOTPSchema),
  AuthController.resendEmailOTP,
);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', authenticate, AuthController.getCurrentUser);

/**
 * @route   GET /api/v1/auth/validate
 * @desc    Validate session
 * @access  Private
 */
router.get('/validate', authenticate, AuthController.validateSession);

export default router;