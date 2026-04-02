import { Router } from 'express';
import { SellOrderController } from '@/controllers/sell-order.controller';
import { authenticate, requireAdminOrOwnership } from '@/middleware/auth';

const router = Router();

/**
 * @route   POST /api/v1/sell-orders
 * @desc    Create a new sell order
 * @access  Private
 */
router.post('/', authenticate, SellOrderController.createSellOrder);

/**
 * @route   GET /api/v1/sell-orders
 * @desc    List sell orders
 * @access  Private (Customers see own, Admin/Staff see all)
 */
router.get('/', authenticate, SellOrderController.listSellOrders);

/**
 * @route   GET /api/v1/sell-orders/:orderId
 * @desc    Get sell order by ID
 * @access  Private (Owner or Admin/Staff)
 */
router.get('/:orderId', authenticate, requireAdminOrOwnership('userId'), SellOrderController.getSellOrder);

/**
 * @route   PUT /api/v1/sell-orders/:orderId
 * @desc    Update sell order
 * @access  Private (Admin/Staff only for status updates)
 */
router.put('/:orderId', authenticate, SellOrderController.updateSellOrder);

/**
 * @route   DELETE /api/v1/sell-orders/:orderId
 * @desc    Cancel a sell order (customer: own PENDING/QUOTE_ACCEPTED/SHIPPED only)
 * @access  Private
 */
router.delete('/:orderId', authenticate, SellOrderController.cancelSellOrder);

export default router;

