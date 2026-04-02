
import { Request, Response } from 'express';
import { PaymentService } from '@/services/payment.service';
import { CreatePaymentRequest, RefundRequest } from '@/types/payment';
import { ApiResponse } from '@/utils/api-response';
import { logger } from '@/config/logger';
import Stripe from 'stripe';
import { PaymentGateway } from '@prisma/client';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16' as any,
});

export const PaymentController = {
  async processPayment(req: Request, res: Response) {
    try {
      const data: CreatePaymentRequest = {
        ...req.body,
        actorId: req.user?.userId,
      };

      // Ensure orderId is present
      if (!data.orderId) {
        ApiResponse.badRequest(res, 'orderId is required');
        return;
      }

      // Default paymentGateway when missing (e.g. BANK_TRANSFER from frontend sends no gateway)
      if (data.paymentGateway == null && data.paymentMethod === 'BANK_TRANSFER') {
        data.paymentGateway = PaymentGateway.MANUAL;
      }
      if (data.paymentGateway == null) {
        ApiResponse.badRequest(res, 'paymentGateway is required');
        return;
      }

      const result = await PaymentService.processPayment(data);
      ApiResponse.created(res, result, 'Payment processed successfully');
    } catch (error) {
      logger.error('Process payment error:', error);
      ApiResponse.error(res, 'Failed to process payment', 500, error);
    }
  },

  async createPaymentIntent(req: Request, res: Response) {
    try {
      const { orderId, amount, currency } = req.body;

      if (!orderId || !amount) {
        ApiResponse.badRequest(res, 'orderId and amount are required');
        return;
      }

      const result = await PaymentService.createStripePaymentIntent(orderId, amount, currency);
      ApiResponse.success(res, result, 'Payment intent created successfully');
    } catch (error) {
      logger.error('Create payment intent error:', error);
      ApiResponse.error(res, 'Failed to create payment intent', 500, error);
    }
  },

  async refundPayment(req: Request, res: Response) {
    try {
      const data: RefundRequest = req.body;
      const result = await PaymentService.processRefund(data);
      ApiResponse.success(res, result, 'Refund processed successfully');
    } catch (error) {
      logger.error('Refund payment error:', error);
      ApiResponse.error(res, 'Failed to process refund', 500, error);
    }
  },

  async getTransaction(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const transaction = await PaymentService.getTransactionById(id);

      if (!transaction) {
        ApiResponse.notFound(res, 'Transaction not found');
        return;
      }

      ApiResponse.success(res, transaction, 'Transaction retrieved successfully');
    } catch (error) {
      logger.error('Get transaction error:', error);
      ApiResponse.error(res, 'Failed to retrieve transaction', 500, error);
    }
  },

  async handleWebhook(req: Request, res: Response) {
    try {
      const { gateway } = req.params;

      if (gateway === 'stripe') {
        const sig = req.headers['stripe-signature'] as string;
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

        if (!sig) {
          logger.warn('Webhook received without stripe-signature header');
          res.status(400).send({ error: 'Missing stripe-signature header' });
          return;
        }

        if (!webhookSecret) {
          logger.error('STRIPE_WEBHOOK_SECRET not configured');
          res.status(500).send({ error: 'Webhook secret not configured' });
          return;
        }

        // Verify signature using raw body
        const rawBody = (req as any).rawBody;
        if (!rawBody) {
          logger.error('Raw body not available for webhook verification');
          res.status(400).send({ error: 'Raw body not available' });
          return;
        }

        let event: Stripe.Event;
        try {
          event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
        } catch (verifyError: any) {
          logger.warn(`Webhook signature verification failed: ${verifyError.message}`);
          res.status(400).send({ error: 'Webhook signature verification failed' });
          return;
        }

        // Process verified event
        await PaymentService.handleWebhook(gateway.toUpperCase() as PaymentGateway, event);
        res.status(200).send({ received: true });
      } else {
        logger.warn(`Unsupported webhook gateway: ${gateway}`);
        res.status(400).send({ error: `Unsupported gateway: ${gateway}` });
      }
    } catch (error) {
      logger.error('Payment webhook error:', error);
      res.status(500).send({ error: 'Webhook processing failed' });
    }
  },
};
