
import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import { config } from '@/config';
import { RoleName, DocumentType, DocumentStatus, KYCStatus } from '@prisma/client';
import { UserService } from './user.service';
import fs from 'fs';
import path from 'path';

export interface UploadDocumentRequest {
  userId: string;
  documentType: DocumentType;
  file: {
    url: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  };
}

export interface KYCStatusResponse {
  kycStatus: KYCStatus;
  kycVerifiedAt: Date | null;
  kycVerifiedBy: string | null;
  kycRejectionReason: string | null;
  documents: Array<{
    id: string;
    documentType: DocumentType;
    fileName: string;
    status: DocumentStatus;
    uploadedAt: Date;
    reviewedAt: Date | null;
    rejectionReason: string | null;
    mimeType?: string;
  }>;
}

export class KYCService {
  /**
   * Upload a KYC document
   */
  static async uploadDocument(data: UploadDocumentRequest): Promise<void> {
    try {
      // Verify user exists and is a customer
      const user = await prisma.user.findUnique({
        where: { id: data.userId },
        include: { role: true },
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Only customers need KYC
      if (!user.role || !UserService.isKYCRequired(user.role.name)) {
        throw new Error('KYC documents are only required for customer accounts');
      }

      // Create document record
      await prisma.userDocument.create({
        data: {
          userId: data.userId,
          documentType: data.documentType,
          documentUrl: data.file.url,
          fileName: data.file.fileName,
          fileSize: data.file.fileSize,
          mimeType: data.file.mimeType,
          status: DocumentStatus.PENDING,
        },
      });

      // Update user KYC status to UNDER_REVIEW if it's PENDING or REJECTED
      if (user.kycStatus === KYCStatus.PENDING || user.kycStatus === KYCStatus.REJECTED) {
        await prisma.user.update({
          where: { id: data.userId },
          data: {
            kycStatus: KYCStatus.UNDER_REVIEW,
            // Clear previous rejection reason when new documents are uploaded
            kycRejectionReason: null,
          },
        });
      }

      logger.info(`KYC document uploaded for user: ${data.userId}, type: ${data.documentType} `);
    } catch (error) {
      logger.error('Error uploading KYC document:', error);
      throw error;
    }
  }

  /**
   * Get KYC status and documents for a user
   */
  static async getKYCStatus(userId: string): Promise<KYCStatusResponse> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          documents: {
            where: { deletedAt: null },
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              documentType: true,
              fileName: true,
              status: true,
              createdAt: true,
              reviewedAt: true,
              rejectionReason: true,
              mimeType: true,
            },
          },
        },
      });

      if (!user) {
        throw new Error('User not found');
      }

      return {
        kycStatus: user.kycStatus,
        kycVerifiedAt: user.kycVerifiedAt,
        kycVerifiedBy: user.kycVerifiedBy,
        kycRejectionReason: user.kycRejectionReason,
        documents: user.documents.map(doc => ({
          id: doc.id,
          documentType: doc.documentType,
          fileName: doc.fileName,
          status: doc.status,
          uploadedAt: doc.createdAt,
          reviewedAt: doc.reviewedAt,
          rejectionReason: doc.rejectionReason,
          mimeType: doc.mimeType,
        })),
      };
    } catch (error) {
      logger.error('Error getting KYC status:', error);
      throw error;
    }
  }

  /**
   * Delete a KYC document (soft delete)
   */
  static async deleteDocument(documentId: string, userId: string): Promise<void> {
    try {
      // Verify document belongs to user
      const document = await prisma.userDocument.findFirst({
        where: {
          id: documentId,
          userId: userId,
          deletedAt: null,
        },
      });

      if (!document) {
        throw new Error('Document not found or access denied');
      }

      // Only allow deletion if document is PENDING or REJECTED
      if (document.status === DocumentStatus.APPROVED) {
        throw new Error('Cannot delete an approved document');
      }

      // Soft delete
      await prisma.userDocument.update({
        where: { id: documentId },
        data: {
          deletedAt: new Date(),
        },
      });

      logger.info(`KYC document deleted: ${documentId} by user: ${userId} `);
    } catch (error) {
      logger.error('Error deleting KYC document:', error);
      throw error;
    }
  }

  /**
   * Get required document types for KYC
   */
  static getRequiredDocumentTypes(): DocumentType[] {
    return [
      DocumentType.ID_PROOF,
      DocumentType.ADDRESS_PROOF,
    ];
  }

  /**
   * Check if user has all required documents
   */
  static async hasAllRequiredDocuments(userId: string): Promise<boolean> {
    try {
      const requiredTypes = this.getRequiredDocumentTypes();
      const documents = await prisma.userDocument.findMany({
        where: {
          userId,
          documentType: { in: requiredTypes },
          status: DocumentStatus.APPROVED,
          deletedAt: null,
        },
        select: { documentType: true },
      });

      const uploadedTypes = new Set(documents.map(d => d.documentType));
      return requiredTypes.every(type => uploadedTypes.has(type));
    } catch (error) {
      logger.error('Error checking required documents:', error);
      return false;
    }
  }

  // ============ ADMIN METHODS ============

  /**
   * Get all users with KYC documents (for admin review)
   */
  static async getAllKYCUsers(filters?: {
    status?: KYCStatus;
    documentStatus?: DocumentStatus;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      const page = filters?.page || 1;
      const limit = filters?.limit || 20;
      const skip = (page - 1) * limit;

      const where: any = {
        deletedAt: null,
        role: {
          name: RoleName.CUSTOMER,
        },
      };

      if (filters?.status) {
        where.kycStatus = filters.status;
      }

      if (filters?.search) {
        where.OR = [
          { email: { contains: filters.search, mode: 'insensitive' } },
          { firstName: { contains: filters.search, mode: 'insensitive' } },
          { lastName: { contains: filters.search, mode: 'insensitive' } },
        ];
      }

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          include: {
            role: true,
            documents: {
              where: {
                deletedAt: null,
                ...(filters?.documentStatus && { status: filters.documentStatus }),
              },
              orderBy: { createdAt: 'desc' },
              select: {
                id: true,
                documentType: true,
                fileName: true,
                documentUrl: true,
                status: true,
                createdAt: true,
                reviewedAt: true,
                reviewedBy: true,
                rejectionReason: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.user.count({ where }),
      ]);

      return {
        users: users.map(user => ({
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          kycStatus: user.kycStatus,
          kycVerifiedAt: user.kycVerifiedAt,
          kycVerifiedBy: user.kycVerifiedBy,
          kycRejectionReason: user.kycRejectionReason,
          documents: user.documents,
          createdAt: user.createdAt,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error getting all KYC users:', error);
      throw error;
    }
  }

  /**
   * Approve a KYC document
   */
  static async approveDocument(documentId: string, reviewerId: string, userId: string): Promise<void> {
    try {
      const document = await prisma.userDocument.findFirst({
        where: {
          id: documentId,
          userId: userId,
          deletedAt: null,
        },
      });

      if (!document) {
        throw new Error('Document not found');
      }

      // Update document status
      await prisma.userDocument.update({
        where: { id: documentId },
        data: {
          status: DocumentStatus.APPROVED,
          reviewedBy: reviewerId,
          reviewedAt: new Date(),
          rejectionReason: null,
        },
      });

      // Check if all required documents are approved
      const hasAllRequired = await this.hasAllRequiredDocuments(userId);

      // If all required documents are approved, verify the user
      if (hasAllRequired) {
        await prisma.user.update({
          where: { id: userId },
          data: {
            kycStatus: KYCStatus.VERIFIED,
            kycVerifiedAt: new Date(),
            kycVerifiedBy: reviewerId,
            kycRejectionReason: null,
          },
        });
      }

      logger.info(`Document ${documentId} approved by ${reviewerId} for user ${userId}`);
    } catch (error) {
      logger.error('Error approving document:', error);
      throw error;
    }
  }

  /**
   * Reject a KYC document
   */
  static async rejectDocument(
    documentId: string,
    reviewerId: string,
    userId: string,
    rejectionReason: string,
  ): Promise<void> {
    try {
      const document = await prisma.userDocument.findFirst({
        where: {
          id: documentId,
          userId: userId,
          deletedAt: null,
        },
      });

      if (!document) {
        throw new Error('Document not found');
      }

      // Update document status
      await prisma.userDocument.update({
        where: { id: documentId },
        data: {
          status: DocumentStatus.REJECTED,
          reviewedBy: reviewerId,
          reviewedAt: new Date(),
          rejectionReason,
        },
      });

      // Update user KYC status to REJECTED
      await prisma.user.update({
        where: { id: userId },
        data: {
          kycStatus: KYCStatus.REJECTED,
          kycRejectionReason: rejectionReason,
        },
      });

      logger.info(`Document ${documentId} rejected by ${reviewerId} for user ${userId}`);
    } catch (error) {
      logger.error('Error rejecting document:', error);
      throw error;
    }
  }

  /**
   * Get user KYC details for admin review
   */
  static async getUserKYCForReview(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          role: true,
          documents: {
            where: { deletedAt: null },
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              documentType: true,
              fileName: true,
              documentUrl: true,
              fileSize: true,
              mimeType: true,
              status: true,
              createdAt: true,
              reviewedAt: true,
              reviewedBy: true,
              rejectionReason: true,
            },
          },
        },
      });

      if (!user) {
        throw new Error('User not found');
      }

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        dateOfBirth: user.dateOfBirth,
        kycStatus: user.kycStatus,
        kycVerifiedAt: user.kycVerifiedAt,
        kycVerifiedBy: user.kycVerifiedBy,
        kycRejectionReason: user.kycRejectionReason,
        documents: user.documents,
        createdAt: user.createdAt,
      };
    } catch (error) {
      logger.error('Error getting user KYC for review:', error);
      throw error;
    }
  }
  /**
   * Get document file path for customer view (verifies document belongs to user)
   */
  static async getDocumentPathForUser(documentId: string, userId: string) {
    try {
      const document = await prisma.userDocument.findFirst({
        where: {
          id: documentId,
          userId,
          deletedAt: null,
        },
      });

      if (!document) {
        throw new Error('Document not found');
      }

      const filename = path.basename(document.documentUrl);
      const filePath = path.join(config.kycUploadDir, filename);

      if (!fs.existsSync(filePath)) {
        throw new Error('File not found on server');
      }

      return {
        filePath,
        mimeType: document.mimeType,
        fileName: document.fileName,
      };
    } catch (error) {
      logger.error('Error getting document path for user:', error);
      throw error;
    }
  }

  /**
   * Get document file path for admin view
   */
  static async getDocumentPath(documentId: string) {
    try {
      const document = await prisma.userDocument.findUnique({
        where: { id: documentId },
      });

      if (!document) {
        throw new Error('Document not found');
      }

      // documentUrl is like '/uploads/kyc/filename.ext'; file lives in config.kycUploadDir (EC2-safe path)
      const filename = path.basename(document.documentUrl);
      const filePath = path.join(config.kycUploadDir, filename);

      if (!fs.existsSync(filePath)) {
        throw new Error('File not found on server');
      }

      return {
        filePath,
        mimeType: document.mimeType,
        fileName: document.fileName,
      };
    } catch (error) {
      logger.error('Error getting document path:', error);
      throw error;
    }
  }

  /**
   * Manually update user KYC status
   */
  static async updateUserKYCStatus(
    userId: string,
    status: KYCStatus,
    reviewerId: string,
    rejectionReason?: string,
  ): Promise<void> {
    try {
      const data: any = {
        kycStatus: status,
      };

      if (status === KYCStatus.VERIFIED) {
        data.kycVerifiedAt = new Date();
        data.kycVerifiedBy = reviewerId;
        data.kycRejectionReason = null;
      } else if (status === KYCStatus.REJECTED) {
        data.kycRejectionReason = rejectionReason;
        data.kycVerifiedAt = null;
        data.kycVerifiedBy = reviewerId; // Track who rejected
      } else {
        // Reset verifier info if moved back to pending/review
        data.kycVerifiedAt = null;
        data.kycVerifiedBy = null;
        data.kycRejectionReason = null;
      }

      await prisma.user.update({
        where: { id: userId },
        data,
      });

      logger.info(`User ${userId} KYC status updated to ${status} by ${reviewerId} `);
    } catch (error) {
      logger.error('Error updating user KYC status:', error);
      throw error;
    }
  }
}
