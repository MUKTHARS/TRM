import { RoleName } from '@prisma/client';

export interface JWTPayload {
  userId: string;
  email: string;
  roles: RoleName[];
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  userId: string;
  tokenId: string;
  iat?: number;
  exp?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  addressLine1?: string;
  addressLine2?: string;
  zipCode?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    customerId?: string | null;
    firstName: string;
    lastName: string;
    roles: RoleName[];
    emailVerified: boolean;
    profileImage?: string | null;
    kycStatus?: string;
  };
  accessToken: string;
  refreshToken: string;
  requiresEmailVerification?: boolean; // For registration flow
}

export interface VerifyOTPRequest {
  email: string;
  otp: string;
}

export interface ResendOTPRequest {
  email: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface Permission {
  resource: string;
  action: string;
}

export interface RolePermissions {
  [RoleName.GUEST]: Permission[];
  [RoleName.CUSTOMER]: Permission[];
  [RoleName.STAFF]: Permission[];
  [RoleName.ADMIN]: Permission[];
  [RoleName.MANAGER]: Permission[];
}

import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}