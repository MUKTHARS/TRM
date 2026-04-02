
import { Router } from 'express';
import { PaymentController } from '@/controllers/payment.controller';
import { authenticate, requireAdmin } from '@/middleware/auth';
import { PaymentGateway } from '@prisma/client';

const router = Router();

// Public webhook route
router.post('/webhook/:gateway', PaymentController.handleWebhook);

// Protected routes
router.post('/process', authenticate, PaymentController.processPayment);
router.post('/create-intent', authenticate, PaymentController.createPaymentIntent);
router.get('/transactions/:id', authenticate, PaymentController.getTransaction);

// Admin only routes
router.post('/refund', authenticate, requireAdmin, PaymentController.refundPayment);

export default router;
