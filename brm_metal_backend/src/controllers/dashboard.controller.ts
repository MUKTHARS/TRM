import { Request, Response } from 'express';
import { DashboardService } from '@/services/dashboard.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';

export class DashboardController {
  /**
   * Get admin/staff dashboard stats
   */
  static async getAdminStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = await DashboardService.getAdminStats();
      ApiResponse.success(res, stats, 'Dashboard stats retrieved successfully');
    } catch (error) {
      logger.error('Get admin dashboard stats controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve dashboard stats', 500, error);
    }
  }

  /**
   * Get customer dashboard stats
   */
  static async getCustomerStats(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const stats = await DashboardService.getCustomerStats(req.user.userId);
      ApiResponse.success(res, stats, 'Dashboard stats retrieved successfully');
    } catch (error) {
      logger.error('Get customer dashboard stats controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve dashboard stats', 500, error);
    }
  }
}

