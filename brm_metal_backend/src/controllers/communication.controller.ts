import { Request, Response } from 'express';
import { CommunicationService, CommunicationQuery } from '@/services/communication.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';
import {
  CommunicationType,
  CommunicationChannel,
  CommunicationStatus,
  CommunicationPurpose,
} from '@prisma/client';

export class CommunicationController {
  /**
   * Get communications
   */
  static async getCommunications(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const query: CommunicationQuery = {
        userId: req.query.userId as string,
        communicationType: req.query.communicationType as CommunicationType,
        channel: req.query.channel as CommunicationChannel,
        status: req.query.status as CommunicationStatus,
        purpose: req.query.purpose as CommunicationPurpose,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 50,
      };

      const result = await CommunicationService.getCommunications(query);
      ApiResponse.success(res, result, 'Communications retrieved successfully');
    } catch (error) {
      logger.error('Get communications controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve communications', 500, error);
    }
  }

  /**
   * Get communication by ID
   */
  static async getCommunication(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { commId } = req.params;
      const comm = await CommunicationService.getCommunicationById(commId);

      if (!comm) {
        ApiResponse.notFound(res, 'Communication not found');
        return;
      }

      ApiResponse.success(res, { communication: comm }, 'Communication retrieved successfully');
    } catch (error) {
      logger.error('Get communication controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve communication', 500, error);
    }
  }

  /**
   * Get communication statistics
   */
  static async getCommunicationStats(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      const stats = await CommunicationService.getCommunicationStats(startDate, endDate);
      ApiResponse.success(res, { stats }, 'Communication statistics retrieved successfully');
    } catch (error) {
      logger.error('Get communication stats controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve communication statistics', 500, error);
    }
  }
}

