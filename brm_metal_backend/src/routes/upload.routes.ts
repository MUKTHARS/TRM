import { Router } from 'express';
import { UploadController } from '@/controllers/upload.controller';
import { upload } from '@/config/upload';
import { authenticate } from '@/middleware/auth';

const router = Router();

/**
 * @route   POST /api/v1/upload
 * @desc    Upload a single file
 * @access  Private (Authenticated users)
 */
router.post(
  '/',
  authenticate,
  upload.single('file'),
  UploadController.uploadFile,
);

/**
 * @route   POST /api/v1/upload/product-images
 * @desc    Upload up to 5 product images (field name: files)
 * @access  Private (Authenticated users)
 */
router.post(
  '/product-images',
  authenticate,
  upload.array('files', 5),
  UploadController.uploadProductImages,
);

export default router;
