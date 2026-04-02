import { Request, Response } from 'express';
import { KYCService } from '@/services/kyc.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';
import { DocumentStatus, KYCStatus } from '@prisma/client';
import fs from 'fs';
import path from 'path';

export class AdminKYCController {
  /**
   * Get all users with KYC documents
   */
  static async getAllKYCUsers(req: Request, res: Response): Promise<void> {
    try {
      const {
        status,
        documentStatus,
        search,
        page = '1',
        limit = '20',
      } = req.query;

      const filters: any = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      };

      if (status && Object.values(KYCStatus).includes(status as KYCStatus)) {
        filters.status = status as KYCStatus;
      }

      if (documentStatus && Object.values(DocumentStatus).includes(documentStatus as DocumentStatus)) {
        filters.documentStatus = documentStatus as DocumentStatus;
      }

      if (search) {
        filters.search = search as string;
      }

      const result = await KYCService.getAllKYCUsers(filters);
      ApiResponse.success(res, result, 'KYC users retrieved successfully');
    } catch (error) {
      logger.error('Get all KYC users controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve KYC users', 500, error);
    }
  }

  /**
   * Get user KYC details for review
   */
  static async getUserKYC(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      if (!userId) {
        ApiResponse.badRequest(res, 'User ID is required');
        return;
      }

      const userKYC = await KYCService.getUserKYCForReview(userId);
      ApiResponse.success(res, userKYC, 'User KYC details retrieved successfully');
    } catch (error) {
      logger.error('Get user KYC controller error:', error);

      if (error instanceof Error && error.message.includes('not found')) {
        ApiResponse.notFound(res, error.message);
        return;
      }

      ApiResponse.error(res, 'Failed to retrieve user KYC details', 500, error);
    }
  }

  /**
   * Approve a KYC document
   */
  static async approveDocument(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { documentId, userId } = req.body;

      if (!documentId || !userId) {
        ApiResponse.badRequest(res, 'Document ID and User ID are required');
        return;
      }

      await KYCService.approveDocument(documentId, req.user.userId, userId);
      ApiResponse.success(res, null, 'Document approved successfully');
    } catch (error) {
      logger.error('Approve document controller error:', error);

      if (error instanceof Error && error.message.includes('not found')) {
        ApiResponse.notFound(res, error.message);
        return;
      }

      ApiResponse.error(res, 'Failed to approve document', 500, error);
    }
  }

  /**
   * Reject a KYC document
   */
  static async rejectDocument(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { documentId, userId, rejectionReason } = req.body;

      if (!documentId || !userId || !rejectionReason) {
        ApiResponse.badRequest(res, 'Document ID, User ID, and rejection reason are required');
        return;
      }

      if (rejectionReason.trim().length < 10) {
        ApiResponse.badRequest(res, 'Rejection reason must be at least 10 characters');
        return;
      }

      await KYCService.rejectDocument(
        documentId,
        req.user.userId,
        userId,
        rejectionReason,
      );

      ApiResponse.success(res, null, 'Document rejected successfully');
    } catch (error) {
      logger.error('Reject document controller error:', error);

      if (error instanceof Error && error.message.includes('not found')) {
        ApiResponse.notFound(res, error.message);
        return;
      }

      ApiResponse.error(res, 'Failed to reject document', 500, error);
    }
  }
  /**
   * Update user KYC status directly
   */
  static async updateUserStatus(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { userId, status, rejectionReason } = req.body;

      if (!userId || !status) {
        ApiResponse.badRequest(res, 'User ID and status are required');
        return;
      }

      if (status === KYCStatus.REJECTED && (!rejectionReason || rejectionReason.trim().length < 5)) {
        ApiResponse.badRequest(res, 'Rejection reason is required and must be at least 5 characters');
        return;
      }

      await KYCService.updateUserKYCStatus(
        userId,
        status as KYCStatus,
        req.user.userId,
        rejectionReason
      );

      ApiResponse.success(res, null, `User KYC status updated to ${status}`);
    } catch (error) {
      logger.error('Update user KYC status controller error:', error);
      ApiResponse.error(res, 'Failed to update user KYC status', 500, error);
    }
  }

  /**
   * View/Download a KYC document
   */
  static async viewDocument(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { documentId } = req.params;

      if (!documentId) {
        ApiResponse.badRequest(res, 'Document ID is required');
        return;
      }

      const { filePath, mimeType, fileName } = await KYCService.getDocumentPath(documentId);

      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);

      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      logger.error('View document controller error:', error);

      if (error instanceof Error && error.message.includes('not found')) {
        ApiResponse.notFound(res, error.message);
        return;
      }

      ApiResponse.error(res, 'Failed to view document', 500, error);
    }
  }
}

