import { Request, Response } from 'express';
import { UserService } from '@/services/user.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';
import {
  UpdateUserRequest,
  AssignRoleRequest,
  UserListQuery,
} from '@/types/user';
import { RoleName } from '@prisma/client';

export class UserController {
  /**
   * Approve user (Admin only)
   */
  static async approveUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      await UserService.approveUser(userId);
      ApiResponse.success(res, null, 'User approved');
    } catch (error) {
      logger.error('Approve user controller error:', error);
      ApiResponse.error(res, 'Failed to approve user', 500, error);
    }
  }

  /**
   * Reject user (Admin only)
   */
  static async rejectUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      await UserService.rejectUser(userId);
      ApiResponse.success(res, null, 'User rejected');
    } catch (error) {
      logger.error('Reject user controller error:', error);
      ApiResponse.error(res, 'Failed to reject user', 500, error);
    }
  }

  /**
   * Get user profile
   */
  static async getProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const profile = await UserService.getUserProfile(req.user.userId);

      if (!profile) {
        ApiResponse.notFound(res, 'User profile not found');
        return;
      }

      ApiResponse.success(res, { profile }, 'Profile retrieved successfully');
    } catch (error) {
      logger.error('Get profile controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve profile', 500, error);
    }
  }

  /**
   * Update user profile
   */
  static async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const updateData: UpdateUserRequest = req.body;
      const updatedUser = await UserService.updateUser(req.user.userId, updateData, req.user.userId);

      const profile = await UserService.getUserProfile(updatedUser.id);
      ApiResponse.success(res, { profile }, 'Profile updated successfully');
    } catch (error) {
      logger.error('Update profile controller error:', error);
      ApiResponse.error(res, 'Failed to update profile', 500, error);
    }
  }

  /**
   * Get user by ID (Admin only)
   */
  static async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const profile = await UserService.getUserProfile(userId);

      if (!profile) {
        ApiResponse.notFound(res, 'User not found');
        return;
      }

      ApiResponse.success(res, { user: profile }, 'User retrieved successfully');
    } catch (error) {
      logger.error('Get user by ID controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve user', 500, error);
    }
  }

  /**
   * Get users list (Admin only)
   */
  static async getUsersList(req: Request, res: Response): Promise<void> {
    try {
      const query: UserListQuery = req.query;
      const result = await UserService.getUsersList(query);
      ApiResponse.success(res, result, 'Users retrieved successfully');
    } catch (error) {
      logger.error('Get users list controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve users', 500, error);
    }
  }

  /**
   * Create user (Admin only)
   */
  static async createUser(req: Request, res: Response): Promise<void> {
    try {
      const userData = req.body;
      const user = await UserService.createUser(userData);
      const profile = await UserService.getUserProfile(user.id);
      ApiResponse.created(res, { user: profile }, 'User created successfully');
    } catch (error) {
      logger.error('Create user controller error:', error);
      if (error instanceof Error && error.message.includes('already exists')) {
        ApiResponse.error(res, 'User with this email already exists', 409, error);
        return;
      }
      ApiResponse.error(res, 'Failed to create user', 500, error);
    }
  }

  /**
   * Update user (Admin only)
   */
  static async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const updateData: UpdateUserRequest = req.body;

      const updatedUser = await UserService.updateUser(userId, updateData, req.user?.userId || 'system');
      const profile = await UserService.getUserProfile(updatedUser.id);
      ApiResponse.success(res, { user: profile }, 'User updated successfully');
    } catch (error) {
      logger.error('Update user controller error:', error);
      ApiResponse.error(res, 'Failed to update user', 500, error);
    }
  }

  /**
   * Delete user (Admin only)
   */
  static async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      // Check if user exists
      const user = await UserService.getUserById(userId);
      if (!user) {
        ApiResponse.notFound(res, 'User not found');
        return;
      }

      await UserService.deleteUser(userId, req.user?.userId || 'system');
      ApiResponse.success(res, null, 'User deleted successfully');
    } catch (error) {
      logger.error('Delete user controller error:', error);
      ApiResponse.error(res, 'Failed to delete user', 500, error);
    }
  }

  /**
   * Assign role to user (Admin only)
   */
  static async assignRole(req: Request, res: Response): Promise<void> {
    try {
      const assignRoleData: AssignRoleRequest = {
        userId: req.params.userId,
        roleId: req.body.roleId,
      };

      // Check if user exists
      const user = await UserService.getUserById(assignRoleData.userId);
      if (!user) {
        ApiResponse.notFound(res, 'User not found');
        return;
      }

      await UserService.assignRole(assignRoleData);
      ApiResponse.success(res, null, 'Role assigned successfully');
    } catch (error) {
      logger.error('Assign role controller error:', error);

      if (error instanceof Error && error.message.includes('not found')) {
        ApiResponse.notFound(res, error.message);
        return;
      }
      ApiResponse.error(res, 'Failed to assign role', 500, error);
    }
  }

  /**
   * Update user role (Admin only) - uses roleName for convenience
   */
  static async updateUserRole(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { roleName }: { roleName: RoleName } = req.body;

      // Check if user exists
      const user = await UserService.getUserById(userId);
      if (!user) {
        ApiResponse.notFound(res, 'User not found');
        return;
      }

      await UserService.updateUserRole(userId, roleName);
      ApiResponse.success(res, null, 'User role updated successfully');
    } catch (error) {
      logger.error('Update user role controller error:', error);

      if (error instanceof Error && error.message.includes('not found')) {
        ApiResponse.notFound(res, error.message);
        return;
      }
      ApiResponse.error(res, 'Failed to update user role', 500, error);
    }
  }

  /**
   * Get user's own profile (for profile page)
   */
  static async getOwnProfile(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      // Check if user is accessing their own profile or is admin
      const isAdmin = req.user.roles.includes(RoleName.ADMIN) ||
        req.user.roles.includes(RoleName.MANAGER);

      if (!isAdmin && req.user.userId !== userId) {
        ApiResponse.forbidden(res, 'Access denied');
        return;
      }

      const profile = await UserService.getUserProfile(userId);

      if (!profile) {
        ApiResponse.notFound(res, 'User profile not found');
        return;
      }

      ApiResponse.success(res, { profile }, 'Profile retrieved successfully');
    } catch (error) {
      logger.error('Get own profile controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve profile', 500, error);
    }
  }

  /**
   * Update user's own profile
   */
  static async updateOwnProfile(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      // Check if user is updating their own profile or is admin
      const isAdmin = req.user.roles.includes(RoleName.ADMIN) ||
        req.user.roles.includes(RoleName.MANAGER);

      if (!isAdmin && req.user.userId !== userId) {
        ApiResponse.forbidden(res, 'Access denied');
        return;
      }

      const updateData: UpdateUserRequest = req.body;

      // If not admin, remove admin-only fields
      if (!isAdmin) {
        delete (updateData as any).isActive;
        delete (updateData as any).emailVerified;
      }

      const updatedUser = await UserService.updateUser(userId, updateData, req.user?.userId || 'system');
      const profile = await UserService.getUserProfile(updatedUser.id);
      ApiResponse.success(res, { profile }, 'Profile updated successfully');
    } catch (error) {
      logger.error('Update own profile controller error:', error);
      ApiResponse.error(res, 'Failed to update profile', 500, error);
    }
  }
}