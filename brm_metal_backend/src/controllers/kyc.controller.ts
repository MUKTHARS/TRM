import { Request, Response } from 'express';
import { KYCService } from '@/services/kyc.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';
import { config } from '@/config';
import { DocumentType } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// KYC uploads go to a separate dir (e.g. /var/data/brm/kyc on EC2) so they survive code deploys
const uploadDir = config.kycUploadDir;
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  logger.info(`KYC upload directory created: ${uploadDir}`);
}

// KYC storage uses env path only (config requires KYC_UPLOAD_DIR)
logger.info(`KYC upload/retrieve path (from env): ${uploadDir}`);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    cb(null, `${req.user?.userId || 'unknown'}-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow PDF, JPG, PNG files
    const allowedMimes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, JPG, and PNG files are allowed.'));
    }
  },
});

export class KYCController {
  /**
   * Upload KYC document
   */
  static upload = [
    upload.single('document'),
    async (req: Request, res: Response): Promise<void> => {
      try {
        if (!req.user) {
          ApiResponse.unauthorized(res, 'Authentication required');
          return;
        }

        if (!req.file) {
          ApiResponse.badRequest(res, 'No file uploaded');
          return;
        }

        const { documentType } = req.body;

        if (!documentType || !Object.values(DocumentType).includes(documentType as DocumentType)) {
          ApiResponse.badRequest(res, 'Invalid document type');
          return;
        }

        // Construct file URL (in production, this would be a CDN URL)
        // Ensure no double slashes if prefix ends with /
        const prefix = config.kycUrlPrefix.endsWith('/') ? config.kycUrlPrefix.slice(0, -1) : config.kycUrlPrefix;
        const fileUrl = `${prefix}/${req.file.filename}`;

        await KYCService.uploadDocument({
          userId: req.user.userId,
          documentType: documentType as DocumentType,
          file: {
            url: fileUrl,
            fileName: req.file.originalname,
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
          },
        });

        ApiResponse.created(res, null, 'Document uploaded successfully');
      } catch (error) {
        logger.error('Upload document controller error:', error);

        if (error instanceof Error) {
          if (error.message.includes('not found')) {
            ApiResponse.notFound(res, error.message);
            return;
          }

          if (error.message.includes('only required for customer')) {
            ApiResponse.forbidden(res, error.message);
            return;
          }
        }

        ApiResponse.error(res, 'Document upload failed', 500, error);
      }
    },
  ];

  /**
   * Get KYC status and documents
   */
  static async getStatus(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const status = await KYCService.getKYCStatus(req.user.userId);
      ApiResponse.success(res, status, 'KYC status retrieved successfully');
    } catch (error) {
      logger.error('Get KYC status controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve KYC status', 500, error);
    }
  }

  /**
   * Delete a KYC document
   */
  static async deleteDocument(req: Request, res: Response): Promise<void> {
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

      await KYCService.deleteDocument(documentId, req.user.userId);
      ApiResponse.success(res, null, 'Document deleted successfully');
    } catch (error) {
      logger.error('Delete document controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('access denied')) {
          ApiResponse.notFound(res, error.message);
          return;
        }

        if (error.message.includes('Cannot delete')) {
          ApiResponse.badRequest(res, error.message);
          return;
        }
      }

      ApiResponse.error(res, 'Failed to delete document', 500, error);
    }
  }

  /**
   * View a KYC document (customer's own document only)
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

      const { filePath, mimeType, fileName } = await KYCService.getDocumentPathForUser(
        documentId,
        req.user.userId,
      );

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

  /**
   * Get required document types
   */
  static async getRequiredTypes(req: Request, res: Response): Promise<void> {
    try {
      const requiredTypes = KYCService.getRequiredDocumentTypes();

      ApiResponse.success(res, {
        requiredTypes,
        allTypes: Object.values(DocumentType),
      }, 'Required document types retrieved successfully');
    } catch (error) {
      logger.error('Get required types controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve document types', 500, error);
    }
  }
}

