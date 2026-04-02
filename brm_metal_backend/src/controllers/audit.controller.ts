import { Request, Response } from 'express';
import { AuditService, AuditLogQuery } from '@/services/audit.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';

export class AuditController {
  /**
   * Get audit logs
   */
  static async getAuditLogs(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const query: AuditLogQuery = {
        userId: req.query.userId as string,
        action: req.query.action as string,
        resource: req.query.resource as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 50,
      };

      const result = await AuditService.getAuditLogs(query);
      ApiResponse.success(res, result, 'Audit logs retrieved successfully');
    } catch (error) {
      logger.error('Get audit logs controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve audit logs', 500, error);
    }
  }

  /**
   * Get audit log by ID
   */
  static async getAuditLog(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { logId } = req.params;
      const log = await AuditService.getAuditLogById(logId);

      if (!log) {
        ApiResponse.notFound(res, 'Audit log not found');
        return;
      }

      ApiResponse.success(res, { log }, 'Audit log retrieved successfully');
    } catch (error) {
      logger.error('Get audit log controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve audit log', 500, error);
    }
  }

  /**
   * Get audit statistics
   */
  static async getAuditStats(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      const stats = await AuditService.getAuditStats(startDate, endDate);
      ApiResponse.success(res, { stats }, 'Audit statistics retrieved successfully');
    } catch (error) {
      logger.error('Get audit stats controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve audit statistics', 500, error);
    }
  }
}

