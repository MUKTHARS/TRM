import { Request, Response } from 'express';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';
import { config } from '@/config';

export class UploadController {
  /**
     * Upload single file
     */
  static async uploadFile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        ApiResponse.badRequest(res, 'No file uploaded');
        return;
      }

      // Construct public URL (assuming static serve setup)
      // Note: You need to configure express to serve static files from 'uploads'
      const baseUrl = config.upload.baseUrl;
      const fileUrl = `${baseUrl}/uploads/products/${req.file.filename}`;

      ApiResponse.success(res, {
        url: fileUrl,
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size,
      }, 'File uploaded successfully');
    } catch (error) {
      logger.error('Upload file controller error:', error);
      ApiResponse.error(res, 'Failed to upload file', 500, error);
    }
  }

  /**
   * Upload up to 5 product images (returns array of URLs)
   */
  static async uploadProductImages(req: Request, res: Response): Promise<void> {
    try {
      const files = req.files as Express.Multer.File[] | undefined;
      if (!files || files.length === 0) {
        ApiResponse.badRequest(res, 'No files uploaded');
        return;
      }
      if (files.length > 5) {
        ApiResponse.badRequest(res, 'Maximum 5 images allowed per product');
        return;
      }

      const baseUrl = config.upload.baseUrl;
      const urls = files.map(f => `${baseUrl}/uploads/products/${f.filename}`);

      ApiResponse.success(res, {
        urls,
        count: urls.length,
      }, 'Files uploaded successfully');
    } catch (error) {
      logger.error('Upload product images controller error:', error);
      ApiResponse.error(res, 'Failed to upload files', 500, error);
    }
  }
}
