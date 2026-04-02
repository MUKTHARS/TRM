import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import { config } from '@/config';
import {
  CreatePaymentRequest,
  PaymentResponse,
  RefundRequest,
  RefundResponse,
  WebhookEvent,
  PaymentAnalytics,
} from '@/types/payment';
import { PaymentStatus, PaymentGateway, PaymentMethod } from '@prisma/client';
import Stripe from 'stripe';

// Initialize Stripe
const stripe = config.payment.stripe.secretKey
  ? new Stripe(config.payment.stripe.secretKey, { apiVersion: '2022-11-15' as any })
  : null;

export class PaymentService {
  /**
   * Process payment
   */
  static async processPayment(paymentData: CreatePaymentRequest): Promise<PaymentResponse> {
    try {
      // Ensure paymentGateway is set (e.g. BANK_TRANSFER from frontend often omits it)
      const paymentGateway =
        paymentData.paymentGateway ??
        (paymentData.paymentMethod === PaymentMethod.BANK_TRANSFER ? PaymentGateway.MANUAL : null);
      if (!paymentGateway) {
        throw new Error('paymentGateway is required');
      }

      // Create payment transaction record
      const transaction = await prisma.paymentTransaction.create({
        data: {
          orderId: paymentData.orderId,
          paymentMethod: paymentData.paymentMethod,
          paymentGateway,
          amount: paymentData.amount,
          currency: paymentData.currency || 'GBP',
          status: PaymentStatus.PENDING,
          createdBy: paymentData.actorId,
        },
      });

      let paymentResponse: PaymentResponse;

      // Process payment based on gateway
      switch (paymentGateway) {
        case PaymentGateway.STRIPE:
          paymentResponse = await this.processStripePayment(transaction.id, paymentData);
          break;
        case PaymentGateway.PAYPAL:
          paymentResponse = await this.processPayPalPayment(transaction.id, paymentData);
          break;
        case PaymentGateway.MANUAL: // If generated
          paymentResponse = await this.processBankTransfer(transaction.id, paymentData);
          break;
        default:
          throw new Error(`Unsupported payment gateway: ${paymentData.paymentGateway}`);
      }

      // Update transaction with gateway response
      await prisma.paymentTransaction.update({
        where: { id: transaction.id },
        data: {
          status: paymentResponse.status,
          gatewayTransactionId: paymentResponse.gatewayTransactionId,
          gatewayResponse: paymentResponse.gatewayResponse,
          processedAt: paymentResponse.status === PaymentStatus.COMPLETED ? new Date() : null,
          failureReason: paymentResponse.status === PaymentStatus.FAILED
            ? paymentResponse.gatewayResponse?.error?.message
            : null,
        },
      });

      logger.info(`Payment processed: ${transaction.id} - ${paymentResponse.status}`);
      return {
        ...paymentResponse,
        transactionId: transaction.id,
      };
    } catch (error) {
      logger.error('Error processing payment:', error);
      throw error;
    }
  }

  /**
   * Process Stripe payment
   */
  private static async processStripePayment(
    transactionId: string,
    paymentData: CreatePaymentRequest,
  ): Promise<PaymentResponse> {
    try {
      if (!stripe) {
        throw new Error('Stripe not configured');
      }

      let paymentIntent: Stripe.PaymentIntent;

      if (paymentData.paymentIntentId) {
        // Confirm existing payment intent
        paymentIntent = await stripe.paymentIntents.confirm(paymentData.paymentIntentId, {
          payment_method: paymentData.paymentMethodId,
        });
      } else {
        // Create new payment intent
        paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(paymentData.amount * 100), // Convert to cents
          currency: paymentData.currency || 'gbp',
          payment_method: paymentData.paymentMethodId,
          confirmation_method: 'manual',
          confirm: true,
          metadata: {
            orderId: paymentData.orderId,
            transactionId,
          },
        });
      }

      let status: PaymentStatus;
      switch (paymentIntent.status as string) {
        case 'succeeded':
          status = PaymentStatus.COMPLETED;
          break;
        case 'requires_action':
        case 'requires_source_action':
          status = PaymentStatus.PROCESSING;
          break;
        case 'requires_payment_method':
        case 'requires_confirmation':
          status = PaymentStatus.PENDING;
          break;
        case 'canceled':
          status = PaymentStatus.CANCELLED;
          break;
        default:
          status = PaymentStatus.FAILED;
      }

      return {
        success: status === PaymentStatus.COMPLETED,
        transactionId,
        gatewayTransactionId: paymentIntent.id,
        status,
        amount: paymentIntent.amount / 100, // Convert back from cents
        currency: paymentIntent.currency.toUpperCase(),
        gatewayResponse: paymentIntent,
        clientSecret: paymentIntent.client_secret,
      };
    } catch (error) {
      logger.error('Stripe payment error:', error);
      return {
        success: false,
        transactionId,
        status: PaymentStatus.FAILED,
        amount: paymentData.amount,
        currency: paymentData.currency || 'GBP',
        gatewayResponse: { error: error instanceof Error ? error.message : 'Unknown error' },
      };
    }
  }

  /**
   * Process PayPal payment
   */
  private static async processPayPalPayment(
    transactionId: string,
    paymentData: CreatePaymentRequest,
  ): Promise<PaymentResponse> {
    try {
      // PayPal integration would go here
      // For now, return a mock response
      logger.warn('PayPal payment processing not implemented');

      return {
        success: false,
        transactionId,
        status: PaymentStatus.FAILED,
        amount: paymentData.amount,
        currency: paymentData.currency || 'GBP',
        gatewayResponse: { error: 'PayPal integration not implemented' },
      };
    } catch (error) {
      logger.error('PayPal payment error:', error);
      return {
        success: false,
        transactionId,
        status: PaymentStatus.FAILED,
        amount: paymentData.amount,
        currency: paymentData.currency || 'GBP',
        gatewayResponse: { error: error instanceof Error ? error.message : 'Unknown error' },
      };
    }
  }

  /**
   * Process Bank Transfer
   * FIX-17: Payment proof is optional at order time; enriched pending response
   */
  private static async processBankTransfer(
    transactionId: string,
    paymentData: CreatePaymentRequest,
  ): Promise<PaymentResponse> {
    try {
      return {
        success: true,
        transactionId,
        status: PaymentStatus.PENDING,
        pending: true,
        amount: paymentData.amount,
        currency: paymentData.currency || 'GBP',
        message: 'Bank transfer order received. Your order will be processed once payment is verified (1-2 business days).',
        gatewayResponse: {
          transactionRefId: paymentData.transactionRefId,
          paymentProof: paymentData.paymentProof || null,
          manual: true,
          verificationRequired: true,
        },
      };
    } catch (error) {
      logger.error('Bank transfer error:', error);
      return {
        success: false,
        transactionId,
        status: PaymentStatus.FAILED,
        amount: paymentData.amount,
        currency: paymentData.currency || 'GBP',
        gatewayResponse: { error: error instanceof Error ? error.message : 'Unknown error' },
      };
    }
  }

  /**
   * Create Stripe payment intent
   */
  static async createStripePaymentIntent(
    orderId: string,
    amount: number,
    currency: string = 'gbp',
  ): Promise<{ clientSecret: string; paymentIntentId: string }> {
    try {
      if (!stripe) {
        throw new Error('Stripe not configured');
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata: { orderId },
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      };
    } catch (error) {
      logger.error('Error creating Stripe payment intent:', error);
      throw error;
    }
  }

  /**
   * Process refund
   */
  static async processRefund(refundData: RefundRequest): Promise<RefundResponse> {
    try {
      // Get original transaction
      const transaction = await prisma.paymentTransaction.findUnique({
        where: { id: refundData.transactionId },
      });

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      if (transaction.status !== PaymentStatus.COMPLETED) {
        throw new Error('Can only refund completed transactions');
      }

      let refundResponse: RefundResponse;

      // Process refund based on gateway
      switch (transaction.paymentGateway) {
        case PaymentGateway.STRIPE:
          refundResponse = await this.processStripeRefund(transaction, refundData);
          break;
        case PaymentGateway.PAYPAL:
          refundResponse = await this.processPayPalRefund(transaction, refundData);
          break;
        default:
          throw new Error(`Unsupported payment gateway: ${transaction.paymentGateway}`);
      }

      // Create refund transaction record
      if (refundResponse.success) {
        await prisma.paymentTransaction.create({
          data: {
            orderId: transaction.orderId,
            paymentMethod: transaction.paymentMethod,
            paymentGateway: transaction.paymentGateway,
            amount: -refundResponse.amount, // Negative amount for refund
            currency: transaction.currency,
            status: PaymentStatus.REFUNDED,
            gatewayTransactionId: refundResponse.refundId,
            gatewayResponse: { refundReason: refundData.reason },
            processedAt: new Date(),
          },
        });
      }

      logger.info(`Refund processed: ${refundData.transactionId} - ${refundResponse.success}`);
      return refundResponse;
    } catch (error) {
      logger.error('Error processing refund:', error);
      throw error;
    }
  }

  /**
   * Process Stripe refund
   */
  private static async processStripeRefund(
    transaction: any,
    refundData: RefundRequest,
  ): Promise<RefundResponse> {
    try {
      if (!stripe) {
        throw new Error('Stripe not configured');
      }

      const refund = await stripe.refunds.create({
        payment_intent: transaction.gatewayTransactionId,
        amount: refundData.amount ? Math.round(refundData.amount * 100) : undefined,
        reason: 'requested_by_customer',
        metadata: {
          originalTransactionId: transaction.id,
          reason: refundData.reason || 'Customer request',
        },
      });

      return {
        success: refund.status === 'succeeded',
        refundId: refund.id,
        amount: refund.amount / 100,
        status: refund.status,
      };
    } catch (error) {
      logger.error('Stripe refund error:', error);
      throw error;
    }
  }

  /**
   * Process PayPal refund
   */
  private static async processPayPalRefund(
    transaction: any,
    refundData: RefundRequest,
  ): Promise<RefundResponse> {
    try {
      // PayPal refund integration would go here
      logger.warn('PayPal refund processing not implemented');
      throw new Error('PayPal refund integration not implemented');
    } catch (error) {
      logger.error('PayPal refund error:', error);
      throw error;
    }
  }

  /**
   * Handle webhook events
   */
  static async handleWebhook(gateway: PaymentGateway, event: WebhookEvent): Promise<void> {
    try {
      switch (gateway) {
        case PaymentGateway.STRIPE:
          await this.handleStripeWebhook(event);
          break;
        case PaymentGateway.PAYPAL:
          await this.handlePayPalWebhook(event);
          break;
        default:
          logger.warn(`Unsupported webhook gateway: ${gateway}`);
      }
    } catch (error) {
      logger.error('Error handling webhook:', error);
      throw error;
    }
  }

  /**
   * Handle Stripe webhook
   */
  private static async handleStripeWebhook(event: WebhookEvent): Promise<void> {
    try {
      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentIntentSucceeded(event.data);
          break;
        case 'payment_intent.payment_failed':
          await this.handlePaymentIntentFailed(event.data);
          break;
        case 'charge.dispute.created':
          await this.handleChargeDispute(event.data);
          break;
        default:
          logger.info(`Unhandled Stripe webhook event: ${event.type}`);
      }
    } catch (error) {
      logger.error('Error handling Stripe webhook:', error);
      throw error;
    }
  }

  /**
   * Handle PayPal webhook
   */
  private static async handlePayPalWebhook(event: WebhookEvent): Promise<void> {
    try {
      // PayPal webhook handling would go here
      logger.warn('PayPal webhook handling not implemented');
    } catch (error) {
      logger.error('Error handling PayPal webhook:', error);
      throw error;
    }
  }

  /**
   * Handle successful payment intent
   */
  private static async handlePaymentIntentSucceeded(paymentIntent: any): Promise<void> {
    try {
      const orderId = paymentIntent.metadata?.orderId;
      if (!orderId) {
        logger.warn('No orderId in payment intent metadata');
        return;
      }

      // Update transaction status
      await prisma.paymentTransaction.updateMany({
        where: {
          orderId,
          gatewayTransactionId: paymentIntent.id,
        },
        data: {
          status: PaymentStatus.COMPLETED,
          processedAt: new Date(),
        },
      });

      // Update order status
      await prisma.order.update({
        where: { id: orderId },
        data: { status: 'CONFIRMED' },
      });

      logger.info(`Payment confirmed for order: ${orderId}`);
    } catch (error) {
      logger.error('Error handling payment intent succeeded:', error);
    }
  }

  /**
   * Handle failed payment intent
   */
  private static async handlePaymentIntentFailed(paymentIntent: any): Promise<void> {
    try {
      const orderId = paymentIntent.metadata?.orderId;
      if (!orderId) {
        logger.warn('No orderId in payment intent metadata');
        return;
      }

      // Update transaction status
      await prisma.paymentTransaction.updateMany({
        where: {
          orderId,
          gatewayTransactionId: paymentIntent.id,
        },
        data: {
          status: PaymentStatus.FAILED,
          failureReason: paymentIntent.last_payment_error?.message || 'Payment failed',
        },
      });

      logger.info(`Payment failed for order: ${orderId}`);
    } catch (error) {
      logger.error('Error handling payment intent failed:', error);
    }
  }

  /**
   * Handle charge dispute
   */
  private static async handleChargeDispute(dispute: any): Promise<void> {
    try {
      logger.warn('Charge dispute created:', dispute.id);
      // Handle dispute logic here (notify admins, update records, etc.)
    } catch (error) {
      logger.error('Error handling charge dispute:', error);
    }
  }

  /**
   * Get payment analytics
   */
  static async getPaymentAnalytics(startDate?: Date, endDate?: Date): Promise<PaymentAnalytics> {
    try {
      const where: any = {};
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = startDate;
        if (endDate) where.createdAt.lte = endDate;
      }

      const [summary, methodBreakdown, gatewayBreakdown] = await Promise.all([
        prisma.paymentTransaction.aggregate({
          where,
          _count: { id: true },
          _sum: { amount: true },
        }),
        prisma.paymentTransaction.groupBy({
          by: ['paymentMethod'],
          where,
          _count: { paymentMethod: true },
        }),
        prisma.paymentTransaction.groupBy({
          by: ['paymentGateway'],
          where,
          _count: { paymentGateway: true },
        }),
      ]);

      const [successfulCount, failedCount, refundedAmount] = await Promise.all([
        prisma.paymentTransaction.count({
          where: { ...where, status: PaymentStatus.COMPLETED },
        }),
        prisma.paymentTransaction.count({
          where: { ...where, status: PaymentStatus.FAILED },
        }),
        prisma.paymentTransaction.aggregate({
          where: { ...where, status: PaymentStatus.REFUNDED },
          _sum: { amount: true },
        }),
      ]);

      // Build breakdown objects
      const paymentMethodBreakdown: Record<PaymentMethod, number> = {
        [PaymentMethod.CREDIT_CARD]: 0,
        [PaymentMethod.DEBIT_CARD]: 0,
        [PaymentMethod.PAYPAL]: 0,
        [PaymentMethod.BANK_TRANSFER]: 0,
        [PaymentMethod.CRYPTOCURRENCY]: 0,
      };

      methodBreakdown.forEach(item => {
        paymentMethodBreakdown[item.paymentMethod] = item._count.paymentMethod;
      });

      const gatewayBreakdownResult: Record<PaymentGateway, number> = {
        [PaymentGateway.STRIPE]: 0,
        [PaymentGateway.PAYPAL]: 0,
        [PaymentGateway.SQUARE]: 0,
        [PaymentGateway.WORLDPAY]: 0,
        [PaymentGateway.MANUAL]: 0,
      };

      gatewayBreakdown.forEach(item => {
        gatewayBreakdownResult[item.paymentGateway] = item._count.paymentGateway;
      });

      return {
        totalTransactions: summary._count.id || 0,
        totalAmount: Number(summary._sum.amount) || 0,
        successfulTransactions: successfulCount,
        failedTransactions: failedCount,
        refundedAmount: Math.abs(Number(refundedAmount._sum.amount)) || 0,
        averageTransactionAmount: summary._count.id
          ? Number(summary._sum.amount) / summary._count.id
          : 0,
        paymentMethodBreakdown: paymentMethodBreakdown,
        gatewayBreakdown: gatewayBreakdownResult,
      };
    } catch (error) {
      logger.error('Error getting payment analytics:', error);
      throw error;
    }
  }

  /**
   * Get transaction by ID
   */
  static async getTransactionById(transactionId: string): Promise<any> {
    try {
      const transaction = await prisma.paymentTransaction.findFirst({
        where: { id: transactionId, deletedAt: null },
        include: {
          order: {
            include: {
              user: {
                select: { id: true, email: true, firstName: true, lastName: true },
              },
            },
          },
        },
      });

      return transaction;
    } catch (error) {
      logger.error('Error getting transaction by ID:', error);
      throw error;
    }
  }
}