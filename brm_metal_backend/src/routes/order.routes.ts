import { Router } from 'express';
import { OrderController } from '@/controllers/order.controller';
import { requireAdmin, authenticate, requireBuyOrderOwnership } from '@/middleware/auth';
import { validateBody } from '@/middleware/validation';
import { createOrderSchema } from '@/validators/order.validator';

const router = Router();

// List orders - customers see their own, admins see all
router.get('/', authenticate, OrderController.listOrders);
// Unified search across buy + sell orders by email, customerId or order number
// MUST be before /:id to avoid route conflict
router.get('/search', authenticate, OrderController.searchOrders);
// Download PDF invoice for an order
router.get('/:id/invoice', authenticate, requireBuyOrderOwnership, OrderController.getOrderInvoice);
// Get single order - customers see their own, admins see all
router.get('/:id', authenticate, requireBuyOrderOwnership, OrderController.getOrder);
// Create order
router.post('/', authenticate, validateBody(createOrderSchema), OrderController.createOrder);
// Update order - admin only
router.put('/:id', authenticate, requireAdmin, OrderController.updateOrder);
// Update order status - admin only
router.patch('/:id/status', authenticate, requireAdmin, OrderController.updateOrderStatus);
// Cancel order - admin can cancel any; customers can cancel their own PENDING/CONFIRMED/PROCESSING
router.delete('/:id', authenticate, requireBuyOrderOwnership, OrderController.cancelOrderByCustomer);

export default router;
