import { prisma } from '@/config/database';
import { config } from '@/config';
import { businessConfig } from '@/config/business.config';
import { JWTService } from '@/utils/jwt';
import { PasswordService } from '@/utils/password';
import { generateOTPWithExpiry } from '@/utils/otp';
import { logger } from '@/config/logger';
import { UserService } from './user.service';
import { EmailService } from './email.service';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  PasswordResetRequest,
  PasswordResetConfirm,
  ChangePasswordRequest,
  JWTPayload,
  RefreshTokenPayload,
} from '@/types/auth';
import { RoleName } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export class AuthService {
  /**
   * Register a new user
   */
  static async register(registerData: RegisterRequest): Promise<AuthResponse> {
    try {
      // Validate password strength
      const passwordValidation = PasswordService.validatePasswordStrength(registerData.password);
      if (!passwordValidation.isValid) {
        throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
      }

      // Create user - registration always creates a CUSTOMER role
      // Explicitly ensure no roleId is passed to enforce customer-only registration
      const user = await UserService.createUser({
        email: registerData.email,
        password: registerData.password,
        firstName: registerData.firstName,
        lastName: registerData.lastName,
        phoneNumber: registerData.phoneNumber,
        dateOfBirth: registerData.dateOfBirth ? new Date(registerData.dateOfBirth) : undefined,
      }, undefined); // Explicitly pass undefined to ensure customer role is assigned

      // Save address/zipCode provided during registration
      if (registerData.zipCode) {
        await prisma.address.create({
          data: {
            userId: user.id,
            firstName: registerData.firstName,
            lastName: registerData.lastName,
            addressLine1: registerData.addressLine1 || '',
            addressLine2: registerData.addressLine2 || undefined,
            city: '',
            state: '',
            postalCode: registerData.zipCode,
            country: 'GB',
            isDefault: true,
          },
        });
      }


      // Generate email verification OTP (6-digit code)
      const { otp, expiresAt } = generateOTPWithExpiry(businessConfig.otp.expiryMinutes);

      // Store OTP in database
      await prisma.user.update({
        where: { id: user.id },
        data: {
          otpCode: otp,
          otpExpiresAt: expiresAt,
          otpAttempts: 0,
        },
      });

      // Send OTP email
      try {
        await EmailService.sendOTPEmail(user.email, otp);
      } catch (emailError) {
        logger.error('Failed to send OTP email:', emailError);
        // For development convenience when email fails
        logger.info(`[DEV - EMAIL FAILED] OTP generated for ${user.email} (check database otpCode field)`);
      }

      // Don't generate tokens yet - user needs to verify email first
      // Return user info without tokens
      return {
        user: {
          id: user.id,
          email: user.email,
          customerId: user.customerId,
          firstName: user.firstName,
          lastName: user.lastName,
          roles: user.role ? [user.role.name] : [],
          emailVerified: false, // Not verified yet
          profileImage: user.profileImage,
          kycStatus: user.kycStatus,
        },
        accessToken: '', // No token until email verified
        refreshToken: '', // No token until email verified
        requiresEmailVerification: true,
      };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Login user
   */
  static async login(loginData: LoginRequest): Promise<AuthResponse> {
    try {
      // Get user by email
      const user = await UserService.getUserByEmail(loginData.email);
      if (!user || !user.isActive) {
        throw new Error('Invalid email or password');
      }

      // Verify password
      const isPasswordValid = await PasswordService.comparePassword(
        loginData.password,
        user.passwordHash,
      );

      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      // Check if email is verified (required for login)
      if (!user.emailVerified) {
        throw new Error('Email not verified. Please verify your email before logging in.');
      }

      // Generate tokens
      const roles = user.role ? [user.role.name] : [];
      const { accessToken, refreshToken } = await this.generateTokens(
        user.id,
        user.email,
        roles,
        loginData.rememberMe,
      );

      // Update last login
      await UserService.updateLastLogin(user.id);

      logger.info(`User logged in successfully: ${user.email}`);

      return {
        user: {
          id: user.id,
          email: user.email,
          customerId: user.customerId,
          firstName: user.firstName,
          lastName: user.lastName,
          roles,
          emailVerified: user.emailVerified,
          profileImage: user.profileImage,
          kycStatus: user.kycStatus,
        },
        accessToken,
        refreshToken,
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  static async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      // Verify refresh token
      const payload = JWTService.verifyRefreshToken(refreshToken);

      // Check if refresh token exists in database
      const storedToken = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
        include: {
          user: {
            include: {
              role: true,
            },
          },
        },
      });

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new Error('Invalid or expired refresh token');
      }

      if (!storedToken.user.isActive || !storedToken.user.role || !storedToken.user.role.isActive) {
        throw new Error('User account is inactive');
      }

      // Generate new tokens
      const roles = storedToken.user.role ? [storedToken.user.role.name] : [];
      const tokens = await this.generateTokens(
        storedToken.user.id,
        storedToken.user.email,
        roles,
      );

      // Remove old refresh token
      await prisma.refreshToken.delete({
        where: { id: storedToken.id },
      });

      logger.info(`Token refreshed for user: ${storedToken.user.email}`);

      return tokens;
    } catch (error) {
      logger.error('Token refresh error:', error);
      throw error;
    }
  }

  /**
   * Logout user
   */
  static async logout(refreshToken: string): Promise<void> {
    try {
      // Remove refresh token from database
      await prisma.refreshToken.deleteMany({
        where: { token: refreshToken },
      });

      logger.info('User logged out successfully');
    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  /**
   * Logout from all devices
   */
  static async logoutAll(userId: string): Promise<void> {
    try {
      // Remove all refresh tokens for user
      await prisma.refreshToken.deleteMany({
        where: { userId },
      });

      logger.info(`User logged out from all devices: ${userId}`);
    } catch (error) {
      logger.error('Logout all error:', error);
      throw error;
    }
  }

  /**
   * Request password reset
   */
  static async requestPasswordReset(resetData: PasswordResetRequest): Promise<void> {
    try {
      const user = await UserService.getUserByEmail(resetData.email);
      if (!user || !user.isActive) {
        // Don't reveal if email exists or not
        logger.info(`Password reset requested for non-existent email: ${resetData.email}`);
        return;
      }

      // Generate reset token
      const resetToken = PasswordService.generateResetToken();
      const expiresAt = new Date(Date.now() + 3600 * 1000); // 1 hour

      // Store reset token in DB (no Redis required)
      await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
      await prisma.passwordResetToken.create({
        data: {
          token: resetToken,
          userId: user.id,
          email: user.email,
          expiresAt,
        },
      });

      // Send password reset email
      await EmailService.sendPasswordResetEmail(user.email, resetToken);

      logger.info(`Password reset requested for user: ${user.email}`);
    } catch (error) {
      logger.error('Password reset request error:', error);
      throw error;
    }
  }

  /**
   * Confirm password reset
   */
  static async confirmPasswordReset(resetData: PasswordResetConfirm): Promise<void> {
    try {
      const row = await prisma.passwordResetToken.findUnique({
        where: { token: resetData.token },
      });
      if (!row) {
        throw new Error('Invalid or expired reset token');
      }
      if (row.expiresAt < new Date()) {
        await prisma.passwordResetToken.delete({ where: { id: row.id } }).catch(() => {});
        throw new Error('Reset token has expired');
      }

      // Validate new password
      const passwordValidation = PasswordService.validatePasswordStrength(resetData.newPassword);
      if (!passwordValidation.isValid) {
        throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
      }

      // Hash new password
      const passwordHash = await PasswordService.hashPassword(resetData.newPassword);

      // Update user password
      await prisma.user.update({
        where: { id: row.userId },
        data: {
          passwordHash,
          updatedAt: new Date(),
        },
      });

      await prisma.passwordResetToken.delete({ where: { id: row.id } });

      // Logout user from all devices
      await this.logoutAll(row.userId);

      logger.info(`Password reset completed for user: ${row.email}`);
    } catch (error) {
      logger.error('Password reset confirmation error:', error);
      throw error;
    }
  }

  /**
   * Change password
   */
  static async changePassword(userId: string, changeData: ChangePasswordRequest): Promise<void> {
    try {
      await UserService.changePassword(userId, changeData.currentPassword, changeData.newPassword);

      // Logout user from all other devices (keep current session)
      await prisma.refreshToken.deleteMany({
        where: {
          userId,
          // Keep only the most recent token (current session)
          createdAt: {
            lt: new Date(Date.now() - 5000), // 5 seconds ago
          },
        },
      });

      logger.info(`Password changed for user: ${userId}`);
    } catch (error) {
      logger.error('Password change error:', error);
      throw error;
    }
  }

  /**
   * Verify email with OTP
   */
  static async verifyEmailOTP(email: string, otp: string): Promise<AuthResponse> {
    try {
      const user = await UserService.getUserByEmail(email);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if OTP exists and is valid
      if (!user.otpCode || !user.otpExpiresAt) {
        throw new Error('OTP not found or expired. Please request a new OTP.');
      }

      // Check attempts (configurable max attempts)
      if (user.otpAttempts >= businessConfig.otp.maxAttempts) {
        // Clear OTP
        await prisma.user.update({
          where: { id: user.id },
          data: {
            otpCode: null,
            otpExpiresAt: null,
            otpAttempts: 0,
          },
        });
        throw new Error('Too many failed attempts. Please request a new OTP.');
      }

      // Verify OTP
      if (otp !== user.otpCode || new Date() > user.otpExpiresAt) {
        // Increment attempts
        await prisma.user.update({
          where: { id: user.id },
          data: {
            otpAttempts: user.otpAttempts + 1,
          },
        });
        throw new Error('Invalid or expired OTP');
      }

      // Verify email in database
      await UserService.verifyEmail(user.id);

      // Remove OTP
      await prisma.user.update({
        where: { id: user.id },
        data: {
          otpCode: null,
          otpExpiresAt: null,
          otpAttempts: 0,
        },
      });

      // Get user and generate tokens
      // User is already fetched above as 'user' variable, but we need the latest state (verified)
      // We can just trust the flow or pass the user object we modified, but let's follow existing pattern to be safe or just minimal change
      // Actually we have `user` from the fetch at top of function.
      const otpData = { userId: user.id }; // Shim for compatibility with below code

      if (!user) {
        throw new Error('User not found');
      }

      const roles = user.role ? [user.role.name] : [];
      const { accessToken, refreshToken } = await this.generateTokens(user.id, user.email, roles);

      // Update last login
      await UserService.updateLastLogin(user.id);

      logger.info(`Email verified with OTP for user: ${email}`);

      return {
        user: {
          id: user.id,
          email: user.email,
          customerId: user.customerId,
          firstName: user.firstName,
          lastName: user.lastName,
          roles,
          emailVerified: true,
          profileImage: user.profileImage,
          kycStatus: user.kycStatus,
        },
        accessToken,
        refreshToken,
      };
    } catch (error) {
      logger.error('Email OTP verification error:', error);
      throw error;
    }
  }

  /**
   * Resend email OTP
   */
  static async resendEmailOTP(email: string): Promise<void> {
    try {
      const user = await UserService.getUserByEmail(email);
      if (!user || !user.isActive) {
        throw new Error('User not found');
      }

      if (user.emailVerified) {
        throw new Error('Email is already verified');
      }

      // Generate new OTP
      const { otp, expiresAt } = generateOTPWithExpiry(businessConfig.otp.passwordResetExpiryMinutes);

      // Store OTP in database
      await prisma.user.update({
        where: { id: user.id },
        data: {
          otpCode: otp,
          otpExpiresAt: expiresAt,
          otpAttempts: 0,
        },
      });

      // Send OTP email
      try {
        await EmailService.sendOTPEmail(user.email, otp);
      } catch (emailError) {
        logger.error('Failed to resend OTP email:', emailError);
        logger.info(`[DEV - EMAIL FAILED] OTP for ${user.email} is: ${otp}`);
      }

      logger.info(`Email OTP resent for user: ${email}`);
    } catch (error) {
      logger.error('Resend email OTP error:', error);
      throw error;
    }
  }

  /**
   * Verify email (legacy token-based - kept for backward compatibility)
   */
  static async verifyEmail(token: string): Promise<void> {
    try {
      const row = await prisma.emailVerificationToken.findUnique({
        where: { token },
      });
      if (!row || row.expiresAt < new Date()) {
        throw new Error('Invalid or expired verification token');
      }

      await UserService.verifyEmail(row.userId);
      await prisma.emailVerificationToken.delete({ where: { id: row.id } });

      logger.info(`Email verified for user: ${row.email}`);
    } catch (error) {
      logger.error('Email verification error:', error);
      throw error;
    }
  }

  /**
   * Resend email verification (legacy - redirects to OTP)
   */
  static async resendEmailVerification(email: string): Promise<void> {
    // Use OTP system instead
    return this.resendEmailOTP(email);
  }

  /**
   * Generate access and refresh tokens
   */
  private static async generateTokens(
    userId: string,
    email: string,
    roles: RoleName[],
    rememberMe: boolean = false,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      // Generate access token
      const accessToken = JWTService.generateAccessToken({
        userId,
        email,
        roles,
      });

      // Generate refresh token
      const refreshTokenId = uuidv4();
      const refreshToken = JWTService.generateRefreshToken({
        userId,
        tokenId: refreshTokenId,
      });

      // Store refresh token in database
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + (rememberMe ? 30 : 7)); // 30 days if remember me, 7 days otherwise

      await prisma.refreshToken.create({
        data: {
          id: refreshTokenId,
          token: refreshToken,
          userId,
          expiresAt,
        },
      });

      return { accessToken, refreshToken };
    } catch (error) {
      logger.error('Token generation error:', error);
      throw error;
    }
  }

  /**
   * Validate user session
   */
  static async validateSession(userId: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { isActive: true },
      });

      return user?.isActive || false;
    } catch (error) {
      logger.error('Session validation error:', error);
      return false;
    }
  }

  /**
   * Get current user info
   */
  static async getCurrentUser(userId: string): Promise<AuthResponse['user'] | null> {
    try {
      const user = await UserService.getUserById(userId);
      if (!user || !user.isActive) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        customerId: user.customerId,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.role ? [user.role.name] : [],
        emailVerified: user.emailVerified,
        profileImage: user.profileImage,
        kycStatus: user.kycStatus,
      };
    } catch (error) {
      logger.error('Get current user error:', error);
      throw error;
    }
  }
}