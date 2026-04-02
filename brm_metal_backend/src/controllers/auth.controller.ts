import { Request, Response } from 'express';
import { AuthService } from '@/services/auth.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';
import {
  LoginRequest,
  RegisterRequest,
  PasswordResetRequest,
  PasswordResetConfirm,
  ChangePasswordRequest,
  VerifyOTPRequest,
  ResendOTPRequest,
} from '@/types/auth';

export class AuthController {
  /**
   * Register a new user
   */
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const registerData: RegisterRequest = req.body;

      // Ensure no roleId is passed through registration
      if ('roleId' in registerData || 'role' in registerData) {
        ApiResponse.badRequest(res, 'Role cannot be specified during registration. All registrations create customer accounts.');
        return;
      }

      const result = await AuthService.register(registerData);

      // If email verification is required
      if (result.requiresEmailVerification) {
        ApiResponse.created(res, {
          user: result.user,
          requiresEmailVerification: true,
          message: 'An OTP has been sent to your email. Please verify to complete registration.',
        }, 'Registration successful. Please verify your email with the OTP sent to your email address.');
        return;
      }

      // If no verification needed, set refresh token cookie
      const isProd = process.env.NODE_ENV === 'production';
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'strict' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      ApiResponse.created(res, {
        user: result.user,
        accessToken: result.accessToken,
      }, 'User registered successfully');
    } catch (error) {
      logger.error('Register controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('already exists')) {
          ApiResponse.error(res, 'User with this email already exists', 409, error);
          return;
        }
        if (error.message.includes('Password validation failed')) {
          ApiResponse.badRequest(res, error.message);
          return;
        }
      }
      ApiResponse.error(res, 'Registration failed', 500, error);
    }
  }

  /**
   * Login user
   */
  static async login(req: Request, res: Response): Promise<void> {
    logger.info('Login API called', { body: req.body });
    try {
      const loginData: LoginRequest = req.body;
      const result = await AuthService.login(loginData);

      // Set refresh token as HTTP-only cookie
      const maxAge = loginData.rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
      const isProd = process.env.NODE_ENV === 'production';
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'strict' : 'lax',
        maxAge,
      });

      ApiResponse.success(res, {
        user: result.user,
        accessToken: result.accessToken,
      }, 'Login successful');
    } catch (error) {
      logger.error('Login controller error:', error);
      if (error instanceof Error) {
        if (error.message.includes('Invalid email or password')) {
          ApiResponse.error(res, 'Invalid email or password', 401, error);
          return;
        }
        if (error.message.includes('Email not verified')) {
          ApiResponse.forbidden(res, error.message);
          return;
        }
      }
      ApiResponse.error(res, 'Login failed', 500, error);
    }
  }

  /**
   * Refresh access token
   */
  static async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

      if (!refreshToken) {
        ApiResponse.unauthorized(res, 'Refresh token required');
        return;
      }

      const result = await AuthService.refreshToken(refreshToken);

      // Set new refresh token as HTTP-only cookie
      const isProd = process.env.NODE_ENV === 'production';
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'strict' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      ApiResponse.success(res, { accessToken: result.accessToken }, 'Token refreshed successfully');
    } catch (error) {
      logger.error('Refresh token controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('Invalid or expired')) {
          ApiResponse.unauthorized(res, 'Invalid or expired refresh token');
          return;
        }
      }
      ApiResponse.error(res, 'Token refresh failed', 500, error);
    }
  }

  /**
   * Logout user
   */
  static async logout(req: Request, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

      if (refreshToken) {
        await AuthService.logout(refreshToken);
      }

      res.clearCookie('refreshToken');
      ApiResponse.success(res, null, 'Logout successful');
    } catch (error) {
      logger.error('Logout controller error:', error);
      res.clearCookie('refreshToken');
      ApiResponse.success(res, null, 'Logout completed');
    }
  }

  /**
   * Logout from all devices
   */
  static async logoutAll(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      await AuthService.logoutAll(req.user.userId);
      res.clearCookie('refreshToken');
      ApiResponse.success(res, null, 'Logged out from all devices successfully');
    } catch (error) {
      logger.error('Logout all controller error:', error);
      ApiResponse.error(res, 'Logout from all devices failed', 500, error);
    }
  }

  /**
   * Request password reset
   */
  static async requestPasswordReset(req: Request, res: Response): Promise<void> {
    try {
      const resetData: PasswordResetRequest = req.body;
      await AuthService.requestPasswordReset(resetData);

      // Always return success to prevent email enumeration
      ApiResponse.success(res, null, 'If the email exists, a password reset link has been sent');
    } catch (error) {
      logger.error('Request password reset controller error:', error);
      // Always return success to prevent email enumeration
      ApiResponse.success(res, null, 'If the email exists, a password reset link has been sent');
    }
  }

  /**
   * Confirm password reset
   */
  static async confirmPasswordReset(req: Request, res: Response): Promise<void> {
    try {
      const resetData: PasswordResetConfirm = req.body;
      await AuthService.confirmPasswordReset(resetData);
      ApiResponse.success(res, null, 'Password reset successfully');
    } catch (error) {
      logger.error('Confirm password reset controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('Invalid or expired')) {
          ApiResponse.badRequest(res, 'Invalid or expired reset token');
          return;
        }
        if (error.message.includes('Password validation failed')) {
          ApiResponse.badRequest(res, error.message);
          return;
        }
      }
      ApiResponse.error(res, 'Password reset failed', 500, error);
    }
  }

  /**
   * Change password
   */
  static async changePassword(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const changeData: ChangePasswordRequest = req.body;
      await AuthService.changePassword(req.user.userId, changeData);

      ApiResponse.success(res, null, 'Password changed successfully');
    } catch (error) {
      logger.error('Change password controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('Current password is incorrect')) {
          ApiResponse.badRequest(res, 'Current password is incorrect');
          return;
        }
        if (error.message.includes('Password validation failed')) {
          ApiResponse.badRequest(res, error.message);
          return;
        }
      }
      ApiResponse.error(res, 'Password change failed', 500, error);
    }
  }

  /**
   * Verify email with OTP
   */
  static async verifyEmailOTP(req: Request, res: Response): Promise<void> {
    try {
      const verifyData: VerifyOTPRequest = req.body;

      if (!verifyData.email || !verifyData.otp) {
        ApiResponse.badRequest(res, 'Email and OTP are required');
        return;
      }

      const result = await AuthService.verifyEmailOTP(verifyData.email, verifyData.otp);

      // Set refresh token as HTTP-only cookie
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      ApiResponse.success(res, {
        user: result.user,
        accessToken: result.accessToken,
      }, 'Email verified successfully');
    } catch (error) {
      logger.error('Verify email OTP controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('expired')) {
          ApiResponse.badRequest(res, error.message);
          return;
        }
        if (error.message.includes('Too many failed attempts')) {
          ApiResponse.error(res, error.message, 429, error);
          return;
        }
      }
      ApiResponse.error(res, 'Email verification failed', 500, error);
    }
  }

  /**
   * Resend email OTP
   */
  static async resendEmailOTP(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;

      if (!email) {
        ApiResponse.badRequest(res, 'Email is required');
        return;
      }

      await AuthService.resendEmailOTP(email);
      ApiResponse.success(res, null, 'OTP sent successfully. Please check your email.');
    } catch (error) {
      logger.error('Resend email OTP controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          ApiResponse.notFound(res, 'User not found');
          return;
        }
        if (error.message.includes('already verified')) {
          ApiResponse.badRequest(res, 'Email is already verified');
          return;
        }
      }
      ApiResponse.error(res, 'Failed to send OTP', 500, error);
    }
  }

  /**
   * Verify email (legacy token-based)
   */
  static async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.params;
      if (!token) {
        ApiResponse.badRequest(res, 'Token is required');
        return;
      }
      await AuthService.verifyEmail(token);
      ApiResponse.success(res, null, 'Email verified successfully');
    } catch (error) {
      logger.error('Verify email controller error:', error);

      if (error instanceof Error && error.message.includes('Invalid or expired')) {
        ApiResponse.badRequest(res, 'Invalid or expired verification token');
        return;
      }
      ApiResponse.error(res, 'Email verification failed', 500, error);
    }
  }

  /**
   * Resend email verification
   */
  static async resendEmailVerification(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      await AuthService.resendEmailVerification(email);
      ApiResponse.success(res, null, 'Verification email sent successfully');
    } catch (error) {
      logger.error('Resend email verification controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('User not found')) {
          ApiResponse.notFound(res, 'User not found');
          return;
        }
        if (error.message.includes('already verified')) {
          ApiResponse.badRequest(res, 'Email is already verified');
          return;
        }
      }
      ApiResponse.error(res, 'Failed to send verification email', 500, error);
    }
  }

  /**
   * Get current user
   */
  static async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const user = await AuthService.getCurrentUser(req.user.userId);

      if (!user) {
        ApiResponse.notFound(res, 'User not found');
        return;
      }

      ApiResponse.success(res, { user }, 'User retrieved successfully');
    } catch (error) {
      logger.error('Get current user controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve user', 500, error);
    }
  }

  /**
   * Validate session
   */
  static async validateSession(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Invalid session');
        return;
      }

      const isValid = await AuthService.validateSession(req.user.userId);

      if (!isValid) {
        ApiResponse.unauthorized(res, 'Session expired or invalid');
        return;
      }

      ApiResponse.success(res, {
        userId: req.user.userId,
        email: req.user.email,
        roles: req.user.roles,
      }, 'Session is valid');
    } catch (error) {
      logger.error('Validate session controller error:', error);
      ApiResponse.error(res, 'Session validation failed', 500, error);
    }
  }
}