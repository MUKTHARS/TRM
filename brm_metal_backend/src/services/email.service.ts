import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import { config } from '@/config';
import { sendEmail } from '@/utils/email/transporter';
import {
  otpEmailTemplate,
  passwordResetTemplate,
  orderConfirmationTemplate,
  paymentPendingTemplate,
} from '@/utils/email/templates';
import {
  CommunicationType,
  CommunicationChannel,
  CommunicationStatus,
  CommunicationPurpose,
} from '@prisma/client';

export class EmailService {

  /**
     * Generic send email method that logs to database
     */
  static async sendEmail(
    recipientEmail: string,
    subject: string,
    html: string,
    purpose: CommunicationPurpose,
    userId?: string,
    metadata?: {
      orderId?: string;
      sellOrderId?: string;
      refiningOrderId?: string;
      refiningQuoteId?: string;
      templateId?: string;
      templateData?: any;
    },
  ) {
    // 1. Create communication record
    let communication = await prisma.communication.create({
      data: {
        userId,
        communicationType: CommunicationType.TRANSACTIONAL, // Default to transactional
        channel: CommunicationChannel.EMAIL,
        recipientEmail,
        subject,
        message: html,
        purpose,
        status: CommunicationStatus.PENDING,
        templateId: metadata?.templateId,
        templateData: metadata?.templateData || {},
        orderId: metadata?.orderId,
        sellOrderId: metadata?.sellOrderId,
        refiningOrderId: metadata?.refiningOrderId,
        refiningQuoteId: metadata?.refiningQuoteId,
      },
    });

    try {
      // 2. Send email via transporter
      const info = await sendEmail(recipientEmail, subject, html);

      // 3. Update communication status to SENT
      communication = await prisma.communication.update({
        where: { id: communication.id },
        data: {
          status: CommunicationStatus.SENT,
          sentAt: new Date(),
          provider: 'nodemailer',
          providerMessageId: info.messageId,
          providerResponse: info,
        },
      });

      logger.info(`Email sent successfully: ${communication.id} to ${recipientEmail}`);
      return communication;
    } catch (error: any) {
      logger.error(`Failed to send email to ${recipientEmail}:`, error);

      // 4. Update communication status to FAILED
      await prisma.communication.update({
        where: { id: communication.id },
        data: {
          status: CommunicationStatus.FAILED,
          failedAt: new Date(),
          statusMessage: error.message || 'Unknown error',
          // Simple retry strategy: failed emails could be picked up by a cron job later
          nextRetryAt: new Date(Date.now() + 5 * 60 * 1000),
        },
      });

      // We don't throw here to prevent blocking the main flow if email fails (unless critical)
      // But typically for OTP/Reset Pwd, the user needs to know.
      // We'll throw so the controller knows it failed.
      throw error;
    }
  }

  /**
     * Send OTP Verification Email
     */
  static async sendOTPEmail(email: string, otp: string) {
    const subject = 'Your Verification Code - Titan Forge Metals';
    // FIX-27: Use branded email template
    const html = otpEmailTemplate(otp);

    // Try to find user to link to communication log
    let userId: string | undefined;
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user) userId = user.id;
    } catch (e) { /* ignore */ }

    return this.sendEmail(
      email,
      subject,
      html,
      CommunicationPurpose.EMAIL_VERIFICATION,
      userId,
      { templateId: 'otp-email', templateData: { otp } },
    );
  }

  /**
     * Send Password Reset Email
     */
  static async sendPasswordResetEmail(email: string, token: string) {
    const subject = 'Password Reset Request - Titan Forge Metals';
    const frontendUrl = config.frontend.baseUrl;
    const resetUrl = `${frontendUrl}/auth/reset-password?token=${token}`;

    // FIX-27: Use branded email template
    const html = passwordResetTemplate(resetUrl);

    let userId: string | undefined;
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user) userId = user.id;
    } catch (e) { /* ignore */ }

    return this.sendEmail(
      email,
      subject,
      html,
      CommunicationPurpose.PASSWORD_RESET,
      userId,
      { templateId: 'password-reset', templateData: { token, resetUrl } },
    );
  }

  /**
     * Send Order Confirmation Email
     */
  static async sendOrderConfirmation(orderId: string, email: string) {
    // FIX-27: Fetch order details for rich email template
    let orderData: any;
    try {
      orderData = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          orderItems: { include: { product: true } },
          shippingAddress: true,
          user: true,
        },
      });
    } catch (e) {
      logger.warn(`Could not fetch order details for email: ${orderId}`);
    }

    const orderNumber = orderData?.orderNumber || orderId;
    const customerName = orderData?.user?.firstName || 'Customer';
    const subject = `Order Confirmation #${orderNumber} - Titan Forge Metals`;

    let html: string;
    if (orderData?.orderItems?.length) {
      html = orderConfirmationTemplate({
        orderNumber,
        customerName,
        items: orderData.orderItems.map((item: any) => ({
          name: item.product?.name || 'Product',
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice || item.product?.price || 0),
          total: Number(item.totalPrice || (item.quantity * (item.unitPrice || item.product?.price || 0))),
        })),
        subtotal: Number(orderData.subtotal || orderData.totalAmount || 0),
        shipping: Number(orderData.shippingCost || 0),
        vat: Number(orderData.taxAmount || 0),
        total: Number(orderData.totalAmount || 0),
        paymentMethod: orderData.paymentMethod === 'BANK_TRANSFER' ? 'Bank Transfer' : (orderData.paymentMethod || 'Card'),
        deliveryAddress: orderData.shippingAddress
          ? `${orderData.shippingAddress.addressLine1}, ${orderData.shippingAddress.city}, ${orderData.shippingAddress.postalCode}`
          : undefined,
      });
    } else {
      // Fallback basic template
      html = orderConfirmationTemplate({
        orderNumber,
        customerName,
        items: [],
        subtotal: 0,
        shipping: 0,
        vat: 0,
        total: 0,
        paymentMethod: 'Bank Transfer',
      });
    }

    let userId: string | undefined;
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user) userId = user.id;
    } catch (e) { /* ignore */ }

    return this.sendEmail(
      email,
      subject,
      html,
      CommunicationPurpose.ORDER_CONFIRMATION,
      userId,
      { orderId, templateId: 'order-confirmation' },
    );
  }

  /**
   * FIX-27: Send payment pending notification (for bank transfers)
   */
  static async sendPaymentPending(orderId: string, email: string, amount: number, customerName: string) {
    let orderNumber = orderId;
    try {
      const order = await prisma.order.findUnique({ where: { id: orderId }, select: { orderNumber: true } });
      if (order) orderNumber = order.orderNumber;
    } catch (e) { /* ignore */ }

    const subject = `Payment Awaiting Verification - ${orderNumber}`;
    const html = paymentPendingTemplate(orderNumber, amount, customerName);

    let userId: string | undefined;
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user) userId = user.id;
    } catch (e) { /* ignore */ }

    return this.sendEmail(
      email,
      subject,
      html,
      CommunicationPurpose.ORDER_CONFIRMATION,
      userId,
      { orderId, templateId: 'payment-pending' },
    );
  }
}
