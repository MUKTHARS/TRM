import { prisma } from '@/config/database';
import { PasswordService } from '@/utils/password';
import { logger } from '@/config/logger';
import {
  CreateUserRequest,
  UpdateUserRequest,
  UserProfileResponse,
  UserWithRole,
  AssignRoleRequest,
  UserListQuery,
  UserListResponse,
} from '@/types/user';
import { RoleName, KYCStatus } from '@prisma/client';

export class UserService {
  /**
   * Check if KYC is required for a given role
   */
  static isKYCRequired(roleName: RoleName): boolean {
    return roleName === RoleName.CUSTOMER;
  }

  /**
   * Get appropriate KYC status for a role
   */
  static getKYCStatusForRole(roleName: RoleName): KYCStatus {
    return this.isKYCRequired(roleName) ? KYCStatus.PENDING : KYCStatus.NOT_APPLICABLE;
  }
  /**
   * Create a new user
   * @param userData - User data for creation
   * @param roleId - Optional role ID. If not provided, defaults to CUSTOMER role.
   *                 Note: When called from registration, this should always be undefined
   *                 to ensure only customers are created through public registration.
   */
  static async createUser(userData: CreateUserRequest, roleId?: string): Promise<UserWithRole> {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Hash password
      const passwordHash = await PasswordService.hashPassword(userData.password);

      // Get default customer role if roleId not provided
      // This ensures registration always creates customers
      let finalRoleId = roleId;
      let userRole: RoleName | null = null;

      if (!finalRoleId) {
        const customerRole = await prisma.role.findUnique({
          where: { name: RoleName.CUSTOMER },
        });
        if (!customerRole) {
          throw new Error('Default customer role not found');
        }
        finalRoleId = customerRole.id;
        userRole = RoleName.CUSTOMER;
      } else {
        // Get the role to determine KYC requirement
        const role = await prisma.role.findUnique({
          where: { id: finalRoleId },
        });
        if (role) {
          userRole = role.name;
        }
      }

      // Determine KYC status based on role
      // KYC is only applicable for CUSTOMER role
      const kycStatus = userRole
        ? this.getKYCStatusForRole(userRole)
        : KYCStatus.PENDING; // Default to PENDING if role not found

      // Generate unique customer ID: BRM-XXXXX
      const userCount = await prisma.user.count();
      const customerId = `BRM-${String(userCount + 1).padStart(5, '0')}`;

      // Create user
      const user = await prisma.user.create({
        data: {
          email: userData.email,
          customerId,
          passwordHash,
          firstName: userData.firstName,
          lastName: userData.lastName,
          phoneNumber: userData.phoneNumber,
          dateOfBirth: userData.dateOfBirth,
          roleId: finalRoleId,
          kycStatus,
        },
        include: {
          role: true,
        },
      });

      logger.info(`User created successfully: ${user.email}`);
      return user;
    } catch (error) {
      logger.error('Error creating user:', error);
      throw error;
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId: string): Promise<UserWithRole | null> {
    try {
      const user = await prisma.user.findFirst({
        where: { id: userId, deletedAt: null },
        include: {
          role: true,
        },
      });

      return user;
    } catch (error) {
      logger.error('Error getting user by ID:', error);
      throw error;
    }
  }

  /**
   * Get user by email
   */
  static async getUserByEmail(email: string): Promise<UserWithRole | null> {
    try {
      const user = await prisma.user.findFirst({
        where: { email, deletedAt: null },
        include: {
          role: true,
        },
      });

      return user;
    } catch (error) {
      logger.error('Error getting user by email:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  static async updateUser(userId: string, updateData: UpdateUserRequest, actorId: string): Promise<UserWithRole> {
    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          ...updateData,
          updatedAt: new Date(),
          updatedBy: actorId,
        },
        include: {
          role: true,
        },
      });

      logger.info(`User updated successfully: ${user.email}`);
      return user;
    } catch (error) {
      logger.error('Error updating user:', error);
      throw error;
    }
  }

  /**
   * Delete user (soft delete by setting isActive to false)
   */
  static async deleteUser(userId: string, actorId: string): Promise<void> {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: {
          isActive: false,
          updatedAt: new Date(),
          updatedBy: actorId,
          deletedAt: new Date(),
        },
      });

      logger.info(`User deleted successfully: ${userId}`);
    } catch (error) {
      logger.error('Error deleting user:', error);
      throw error;
    }
  }

  /**
   * Assign role to user
   */
  static async assignRole(assignRoleData: AssignRoleRequest): Promise<void> {
    try {
      // Verify role exists
      const role = await prisma.role.findUnique({
        where: { id: assignRoleData.roleId },
      });

      if (!role || !role.isActive) {
        throw new Error('Role not found or inactive');
      }

      // Get current user to check current role
      const currentUser = await prisma.user.findUnique({
        where: { id: assignRoleData.userId },
        include: { role: true },
      });

      if (!currentUser) {
        throw new Error('User not found');
      }

      // Determine new KYC status based on role
      const newKYCStatus = this.getKYCStatusForRole(role.name);

      // Update user's role and KYC status
      await prisma.user.update({
        where: { id: assignRoleData.userId },
        data: {
          roleId: assignRoleData.roleId,
          kycStatus: newKYCStatus,
          // Clear KYC verification fields if role is not customer
          ...(newKYCStatus === KYCStatus.NOT_APPLICABLE && {
            kycVerifiedAt: null,
            kycVerifiedBy: null,
            kycRejectionReason: null,
          }),
          updatedAt: new Date(),
        },
      });

      logger.info(`Role ${role.name} assigned to user ${assignRoleData.userId}, KYC status set to ${newKYCStatus}`);
    } catch (error) {
      logger.error('Error assigning role:', error);
      throw error;
    }
  }

  /**
   * Update user role by role name
   */
  static async updateUserRole(userId: string, roleName: RoleName): Promise<void> {
    try {
      // Find role by name
      const role = await prisma.role.findUnique({
        where: { name: roleName },
      });

      if (!role || !role.isActive) {
        throw new Error('Role not found or inactive');
      }

      // Update user's role
      await prisma.user.update({
        where: { id: userId },
        data: {
          roleId: role.id,
          updatedAt: new Date(),
        },
      });

      logger.info(`User ${userId} role updated to ${roleName}`);
    } catch (error) {
      logger.error('Error updating user role:', error);
      throw error;
    }
  }

  /**
   * Get user profile response
   */
  static async getUserProfile(userId: string): Promise<UserProfileResponse | null> {
    try {
      const user = await this.getUserById(userId);
      if (!user || !user.role) return null;

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        dateOfBirth: user.dateOfBirth,
        emailVerified: user.emailVerified,
        profileImage: user.profileImage,
        role: user.role.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };
    } catch (error) {
      logger.error('Error getting user profile:', error);
      throw error;
    }
  }

  /**
   * Get users list with pagination and filtering
   */
  static async getUsersList(query: UserListQuery): Promise<UserListResponse> {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        role,
        isActive,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = query;

      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = { deletedAt: null };

      if (search) {
        where.OR = [
          { email: { contains: search, mode: 'insensitive' } },
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (isActive !== undefined) {
        where.isActive = isActive;
      }

      if (role) {
        // Find role by name to get roleId
        const roleRecord = await prisma.role.findUnique({
          where: { name: role },
        });
        if (roleRecord) {
          where.roleId = roleRecord.id;
        }
      }

      // Get total count
      const total = await prisma.user.count({ where });

      // Get users
      const users = await prisma.user.findMany({
        where,
        include: {
          role: true,
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      });

      const userProfiles: UserProfileResponse[] = users.map(user => ({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        dateOfBirth: user.dateOfBirth,
        emailVerified: user.emailVerified,
        profileImage: user.profileImage,
        role: user.role.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      }));

      return {
        users: userProfiles,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error getting users list:', error);
      throw error;
    }
  }

  /**
   * Update user's last login timestamp
   */
  static async updateLastLogin(userId: string): Promise<void> {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: {
          lastLoginAt: new Date(),
        },
      });
    } catch (error) {
      logger.error('Error updating last login:', error);
      throw error;
    }
  }

  /**
   * Verify user email
   */
  static async verifyEmail(userId: string): Promise<void> {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: {
          emailVerified: true,
          updatedAt: new Date(),
        },
      });

      logger.info(`Email verified for user: ${userId}`);
    } catch (error) {
      logger.error('Error verifying email:', error);
      throw error;
    }
  }

  /**
   * Change user password
   */
  static async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      // Get user with current password
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isCurrentPasswordValid = await PasswordService.comparePassword(
        currentPassword,
        user.passwordHash,
      );

      if (!isCurrentPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Validate new password strength
      const passwordValidation = PasswordService.validatePasswordStrength(newPassword);
      if (!passwordValidation.isValid) {
        throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
      }

      // Hash new password
      const newPasswordHash = await PasswordService.hashPassword(newPassword);

      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: {
          passwordHash: newPasswordHash,
          updatedAt: new Date(),
        },
      });

      logger.info(`Password changed for user: ${userId}`);
    } catch (error) {
      logger.error('Error changing password:', error);
      throw error;
    }
  }

  /**
   * Approve a user (Admin only)
   */
  static async approveUser(userId: string): Promise<void> {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { isActive: true }
      });
      logger.info(`User approved: ${userId}`);
    } catch (error) {
      logger.error('Error approving user:', error);
      throw error;
    }
  }

  /**
   * Reject a user (Admin only)
   */
  static async rejectUser(userId: string): Promise<void> {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { isActive: false }
      });
      logger.info(`User rejected: ${userId}`);
    } catch (error) {
      logger.error('Error rejecting user:', error);
      throw error;
    }
  }
}