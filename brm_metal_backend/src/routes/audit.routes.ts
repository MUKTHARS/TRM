import { Router } from 'express';
import { AuditController } from '@/controllers/audit.controller';
import { authenticate, requireAdmin } from '@/middleware/auth';

const router = Router();

/**
 * @route   GET /api/v1/audit/logs
 * @desc    Get audit logs with filtering and pagination
 * @access  Private (Admin only)
 */
router.get('/logs', authenticate, requireAdmin, AuditController.getAuditLogs);

/**
 * @route   GET /api/v1/audit/logs/:logId
 * @desc    Get audit log by ID
 * @access  Private (Admin only)
 */
router.get('/logs/:logId', authenticate, requireAdmin, AuditController.getAuditLog);

/**
 * @route   GET /api/v1/audit/stats
 * @desc    Get audit statistics
 * @access  Private (Admin only)
 */
router.get('/stats', authenticate, requireAdmin, AuditController.getAuditStats);

export default router;

