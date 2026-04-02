import { Router } from 'express';
import { DashboardController } from '@/controllers/dashboard.controller';
import { authenticate, requireAdmin, requireStaff } from '@/middleware/auth';

const router = Router();

/**
 * @route   GET /api/v1/dashboard/admin
 * @desc    Get admin/staff dashboard stats
 * @access  Private (Admin/Staff)
 */
router.get('/admin', authenticate, requireStaff, DashboardController.getAdminStats);

/**
 * @route   GET /api/v1/dashboard/customer
 * @desc    Get customer dashboard stats
 * @access  Private (Customer)
 */
router.get('/customer', authenticate, DashboardController.getCustomerStats);

export default router;

