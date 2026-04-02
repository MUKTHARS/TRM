import { Router } from 'express';
import { CommunicationController } from '@/controllers/communication.controller';
import { authenticate, requireAdmin } from '@/middleware/auth';

const router = Router();

/**
 * @route   GET /api/v1/communications
 * @desc    Get communications with filtering and pagination
 * @access  Private (Admin only)
 */
router.get('/', authenticate, requireAdmin, CommunicationController.getCommunications);

/**
 * @route   GET /api/v1/communications/:commId
 * @desc    Get communication by ID
 * @access  Private (Admin only)
 */
router.get('/:commId', authenticate, requireAdmin, CommunicationController.getCommunication);

/**
 * @route   GET /api/v1/communications/stats
 * @desc    Get communication statistics
 * @access  Private (Admin only)
 */
router.get('/stats', authenticate, requireAdmin, CommunicationController.getCommunicationStats);

export default router;

