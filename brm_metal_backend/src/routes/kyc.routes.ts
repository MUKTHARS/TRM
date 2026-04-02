import { Router } from 'express';
import { KYCController } from '@/controllers/kyc.controller';
import { AdminKYCController } from '@/controllers/admin-kyc.controller';
import { authenticate, requireRole, requireAdmin } from '@/middleware/auth';
import { RoleName } from '@prisma/client';

const router = Router();

// Middleware to ensure only customers can access KYC endpoints
const requireCustomerOnly = requireRole(RoleName.CUSTOMER);

/**
 * @route   POST /api/v1/kyc/documents
 * @desc    Upload a KYC document
 * @access  Private (Customer only)
 */
router.post('/documents', authenticate, requireCustomerOnly, KYCController.upload);

/**
 * @route   GET /api/v1/kyc/status
 * @desc    Get KYC status and documents
 * @access  Private (Customer only)
 */
router.get('/status', authenticate, requireCustomerOnly, KYCController.getStatus);

/**
 * @route   GET /api/v1/kyc/documents/:documentId/view
 * @desc    View a KYC document (own documents only)
 * @access  Private (Customer only)
 */
router.get('/documents/:documentId/view', authenticate, requireCustomerOnly, KYCController.viewDocument);

/**
 * @route   DELETE /api/v1/kyc/documents/:documentId
 * @desc    Delete a KYC document
 * @access  Private (Customer only)
 */
router.delete('/documents/:documentId', authenticate, requireCustomerOnly, KYCController.deleteDocument);

/**
 * @route   GET /api/v1/kyc/required-types
 * @desc    Get required document types for KYC
 * @access  Private
 */
router.get('/required-types', authenticate, KYCController.getRequiredTypes);

// ============ ADMIN ROUTES ============

/**
 * @route   GET /api/v1/kyc/admin/users
 * @desc    Get all users with KYC documents (Admin only)
 * @access  Private (Admin)
 */
router.get('/admin/users', authenticate, requireAdmin, AdminKYCController.getAllKYCUsers);

/**
 * @route   GET /api/v1/kyc/admin/users/:userId
 * @desc    Get user KYC details for review (Admin only)
 * @access  Private (Admin)
 */
router.get('/admin/users/:userId', authenticate, requireAdmin, AdminKYCController.getUserKYC);

/**
 * @route   GET /api/v1/kyc/admin/documents/:documentId/view
 * @desc    View a KYC document (Admin only)
 * @access  Private (Admin)
 */
router.get('/admin/documents/:documentId/view', authenticate, requireAdmin, AdminKYCController.viewDocument);

/**
 * @route   POST /api/v1/kyc/admin/approve
 * @desc    Approve a KYC document (Admin only)
 * @access  Private (Admin)
 */
router.post('/admin/approve', authenticate, requireAdmin, AdminKYCController.approveDocument);

/**
 * @route   POST /api/v1/kyc/admin/reject
 * @desc    Reject a KYC document (Admin only)
 * @access  Private (Admin)
 */
router.post('/admin/reject', authenticate, requireAdmin, AdminKYCController.rejectDocument);

/**
 * @route   POST /api/v1/kyc/admin/status
 * @desc    Update user KYC status (Approve/Reject Application)
 * @access  Private (Admin)
 */
router.post('/admin/status', authenticate, requireAdmin, AdminKYCController.updateUserStatus);

export default router;

