import { PaymentTransaction, PaymentMethod, PaymentGateway, PaymentStatus } from '@prisma/client';

export interface CreatePaymentRequest {
  orderId: string;
  paymentMethod: PaymentMethod;
  paymentGateway: PaymentGateway;
  amount: number;
  currency?: string;
  paymentMethodId?: string; // Stripe payment method ID
  paymentIntentId?: string; // Stripe payment intent ID
  paymentProof?: string; // For manual bank transfers
  transactionRefId?: string; // User provided reference for manual transfers
  actorId?: string; // User ID creating the payment
}

export interface PaymentResponse {
  success: boolean;
  transactionId: string;
  gatewayTransactionId?: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  pending?: boolean; // FIX-17: Indicates payment awaiting verification
  message?: string; // FIX-17: Human-readable status message
  gatewayResponse?: any;
  clientSecret?: string; // For Stripe
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: Date;
}

export interface RefundRequest {
  transactionId: string;
  amount?: number; // Partial refund if specified
  reason?: string;
}

export interface RefundResponse {
  success: boolean;
  refundId: string;
  amount: number;
  status: string;
}

export interface StripePaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: string;
  client_secret: string;
  payment_method?: string;
}

export interface PayPalOrder {
  id: string;
  status: string;
  purchase_units: Array<{
    amount: {
      currency_code: string;
      value: string;
    };
  }>;
}

export interface WebhookEvent {
  id: string;
  type: string;
  data: any;
  created: number;
}

export interface PaymentAnalytics {
  totalTransactions: number;
  totalAmount: number;
  successfulTransactions: number;
  failedTransactions: number;
  refundedAmount: number;
  averageTransactionAmount: number;
  paymentMethodBreakdown: Record<PaymentMethod, number>;
  gatewayBreakdown: Record<PaymentGateway, number>;
}