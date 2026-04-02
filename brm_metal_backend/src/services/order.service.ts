import PDFDocument from 'pdfkit';
import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import { businessConfig } from '@/config/business.config';
import { InventoryService } from './inventory.service';
import { EmailService } from './email.service';
import {
  CreateOrderRequest,
  UpdateOrderRequest,
  OrderWithDetails,
  OrderListQuery,
  OrderListResponse,
  OrderCalculation,
  CartItem,
  OrderSummary,
} from '@/types/order';
import { OrderStatus, RoleName, Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { v4 as uuidv4 } from 'uuid';

export class OrderService {
  /**
   * Create a new order
   */
  static async createOrder(orderData: CreateOrderRequest, actorId: string): Promise<OrderWithDetails> {
    try {
      const newOrder = await prisma.$transaction(async (tx) => {
        // Check if user can perform transactions
        const user = await tx.user.findUnique({
          where: { id: orderData.userId },
          include: { role: true },
        });

        if (!user) {
          throw new Error('User not found');
        }

        // KYC: allow order creation for all users; KYC can be enforced at payment verification or fulfillment.
        // (Previously we blocked here and no orders were saved, so admin/customer saw no orders.)

        // ...existing code...
        // Validate addresses exist
        const [shippingAddress, billingAddress] = await Promise.all([
          tx.address.findUnique({ where: { id: orderData.shippingAddressId } }),
          tx.address.findUnique({ where: { id: orderData.billingAddressId } }),
        ]);

        if (!shippingAddress || !billingAddress) {
          throw new Error('Invalid shipping or billing address');
        }
        if (shippingAddress.userId !== orderData.userId || billingAddress.userId !== orderData.userId) {
          throw new Error('Shipping or billing address does not belong to you');
        }

        // Validate products and check availability
        const productIds = orderData.orderItems.map(item => item.productId);
        const products = await tx.product.findMany({
          where: { id: { in: productIds }, isActive: true },
          include: { inventory: true },
        });

        if (products.length !== productIds.length) {
          throw new Error('One or more products not found or inactive');
        }

        // Validate that all products have valid prices
        for (const product of products) {
          if (!product.price || Number(product.price) < 0) {
            throw new Error(`Product "${product.name}" has an invalid price`);
          }
        }

        // Check inventory availability
        for (const orderItem of orderData.orderItems) {
          const product = products.find(p => p.id === orderItem.productId);
          if (!product) {
            throw new Error(`Product not found: ${orderItem.productId}`);
          }

          const availability = await InventoryService.checkAvailability(
            orderItem.productId,
            orderItem.quantity,
          );

          if (!availability.available) {
            throw new Error(`Insufficient inventory for product: ${product.name}`);
          }
        }

        // Calculate order totals
        const calculation = this.calculateOrderTotals(orderData.orderItems, products);

        // Generate order number
        const orderNumber = await this.generateOrderNumber();

        // Create order - ensure all amounts are properly formatted as Decimal
        const order = await tx.order.create({
          data: {
            userId: orderData.userId,
            orderNumber,
            status: OrderStatus.PENDING,
            subtotalAmount: new Decimal(calculation.subtotalAmount.toFixed(2)),
            taxAmount: new Decimal(calculation.taxAmount.toFixed(2)),
            shippingAmount: new Decimal(calculation.shippingAmount.toFixed(2)),
            discountAmount: new Decimal(calculation.discountAmount.toFixed(2)),
            totalAmount: new Decimal(calculation.totalAmount.toFixed(2)),
            shippingAddressId: orderData.shippingAddressId,
            billingAddressId: orderData.billingAddressId,
            notes: orderData.notes,
            createdBy: actorId,
          },
          include: {
            orderItems: {
              include: { product: true },
            },
            shippingAddress: true,
            billingAddress: true,
            paymentTransactions: true,
          },
        });

        // Create order items
        for (const orderItem of orderData.orderItems) {
          const product = products.find(p => p.id === orderItem.productId);
          if (!product) {
            throw new Error(`Product ${orderItem.productId} not found in validated products list`);
          }

          const unitPrice = Number(product.price);
          if (isNaN(unitPrice) || unitPrice < 0) {
            throw new Error(`Invalid price for product ${product.name}: ${product.price}`);
          }

          const totalPrice = unitPrice * orderItem.quantity;

          await tx.orderItem.create({
            data: {
              orderId: order.id,
              productId: orderItem.productId,
              quantity: orderItem.quantity,
              unitPrice: new Decimal(unitPrice.toFixed(2)),
              totalPrice: new Decimal(totalPrice.toFixed(2)),
            },
          });

          // Reserve inventory
          await InventoryService.reserveInventory({
            productId: orderItem.productId,
            quantity: orderItem.quantity,
            reservationId: `order_${order.id}_${orderItem.productId}`,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
          }, tx);
        }

        // Build complete order from created order + order items (avoids relying on findUnique returning non-null)
        const orderItemsWithProduct = await tx.orderItem.findMany({
          where: { orderId: order.id },
          include: { product: true },
        });
        const completeOrder: OrderWithDetails = {
          ...order,
          orderItems: orderItemsWithProduct,
          shippingAddress: order.shippingAddress,
          billingAddress: order.billingAddress,
          paymentTransactions: order.paymentTransactions ?? [],
        };

        logger.info(`Order created successfully: ${order.orderNumber}`);
        return completeOrder;
      });

      // Send order confirmation email
      if (newOrder) {
        const user = await prisma.user.findUnique({ where: { id: newOrder.userId } });
        if (user) {
          EmailService.sendOrderConfirmation(newOrder.id, user.email)
            .catch(err => logger.error(`Failed to send order confirmation email for order ${newOrder.orderNumber}:`, err));
        }
      }

      return newOrder;
    } catch (error: any) {
      logger.error('Error creating order:', error);
      // Ensure we always throw an Error with a string message so the API returns a useful response
      const msg =
        typeof error?.message === 'string' ? error.message
        : typeof error === 'string' ? error
        : error?.meta?.cause != null ? String(error.meta.cause)
        : error?.code === 'P2003' ? 'Invalid reference (address or product). Please check your delivery details and try again.'
        : error?.code === 'P2002' ? 'A conflict occurred (e.g. duplicate). Please refresh and try again.'
        : null;
      if (msg) {
        if (error?.message !== msg) throw new Error(msg);
        throw error;
      }
      throw new Error('Failed to create order');
    }
  }

  /**
   * Get order by ID
   */
  static async getOrderById(orderId: string): Promise<OrderWithDetails | null> {
    try {
      const order = await prisma.order.findFirst({
        where: { id: orderId, deletedAt: null },
        include: {
          orderItems: {
            include: { product: true },
          },
          shippingAddress: true,
          billingAddress: true,
          paymentTransactions: true,
        },
      });

      return order;
    } catch (error) {
      logger.error('Error getting order by ID:', error);
      throw error;
    }
  }

  /**
   * Get order by order number
   */
  static async getOrderByNumber(orderNumber: string): Promise<OrderWithDetails | null> {
    try {
      const order = await prisma.order.findFirst({
        where: { orderNumber, deletedAt: null },
        include: {
          orderItems: {
            include: { product: true },
          },
          shippingAddress: true,
          billingAddress: true,
          paymentTransactions: true,
        },
      });

      return order;
    } catch (error) {
      logger.error('Error getting order by number:', error);
      throw error;
    }
  }

  /**
   * Update order
   */
  static async updateOrder(orderId: string, updateData: UpdateOrderRequest, actorId: string): Promise<OrderWithDetails> {
    try {
      // Validate addresses if provided
      if (updateData.shippingAddressId || updateData.billingAddressId) {
        const addressIds = [updateData.shippingAddressId, updateData.billingAddressId].filter(Boolean);
        const addresses = await prisma.address.findMany({
          where: { id: { in: addressIds } },
        });

        if (addresses.length !== addressIds.length) {
          throw new Error('Invalid address provided');
        }
      }

      const order = await prisma.order.update({
        where: { id: orderId },
        data: {
          ...updateData,
          updatedAt: new Date(),
          updatedBy: actorId,
        },
        include: {
          orderItems: {
            include: { product: true },
          },
          shippingAddress: true,
          billingAddress: true,
          paymentTransactions: true,
        },
      });

      logger.info(`Order updated successfully: ${order.orderNumber}`);
      return order;
    } catch (error) {
      logger.error('Error updating order:', error);
      throw error;
    }
  }

  /**
   * FIX-13: Valid order status transitions (state machine)
   */
  private static readonly VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.CANCELLED, OrderStatus.REFUNDED],
    [OrderStatus.CONFIRMED]: [OrderStatus.PENDING, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.CANCELLED, OrderStatus.REFUNDED],
    [OrderStatus.PROCESSING]: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.CANCELLED, OrderStatus.REFUNDED],
    [OrderStatus.SHIPPED]: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PROCESSING, OrderStatus.DELIVERED, OrderStatus.CANCELLED, OrderStatus.REFUNDED],
    [OrderStatus.DELIVERED]: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.CANCELLED, OrderStatus.REFUNDED],
    [OrderStatus.CANCELLED]: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.REFUNDED],
    [OrderStatus.REFUNDED]: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.CANCELLED],
  };

  /**
   * Validate that a status transition is allowed
   */
  private static validateTransition(currentStatus: OrderStatus, newStatus: OrderStatus): void {
    const allowedTransitions = this.VALID_TRANSITIONS[currentStatus];
    if (!allowedTransitions || !allowedTransitions.includes(newStatus)) {
      throw new Error(
        `Invalid status transition: ${currentStatus} → ${newStatus}. ` +
        `Allowed transitions from ${currentStatus}: ${allowedTransitions?.join(', ') || 'none'}`
      );
    }
  }

  /**
   * Update order status
   */
  static async updateOrderStatus(orderId: string, status: OrderStatus, notes?: string): Promise<OrderWithDetails> {
    try {
      return await prisma.$transaction(async (tx) => {
        // FIX-13: Fetch current order to validate transition
        const currentOrder = await tx.order.findUnique({
          where: { id: orderId },
          select: { status: true },
        });

        if (!currentOrder) {
          throw new Error('Order not found');
        }

        // Validate the transition
        this.validateTransition(currentOrder.status, status);

        const order = await tx.order.update({
          where: { id: orderId },
          data: {
            status,
            notes: notes || undefined,
            updatedAt: new Date(),
          },
          include: {
            orderItems: {
              include: { product: true },
            },
            shippingAddress: true,
            billingAddress: true,
            paymentTransactions: true,
          },
        });

        // Handle status-specific logic
        await this.handleStatusChange(order, status, tx);

        logger.info(`Order status updated: ${order.orderNumber} -> ${status}`);
        return order;
      });
    } catch (error) {
      logger.error('Error updating order status:', error);
      throw error;
    }
  }

  /**
   * Cancel order
   */
  static async cancelOrder(orderId: string, actorId: string, reason?: string): Promise<OrderWithDetails> {
    try {
      return await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({
          where: { id: orderId },
          include: { orderItems: true },
        });

        if (!order) {
          throw new Error('Order not found');
        }

        if (order.status === OrderStatus.DELIVERED || order.status === OrderStatus.CANCELLED) {
          throw new Error('Cannot cancel order in current status');
        }

        // Release inventory reservations
        for (const item of order.orderItems) {
          await InventoryService.releaseReservation(`order_${orderId}_${item.productId}`, tx);
        }

        // Update order status
        const updatedOrder = await tx.order.update({
          where: { id: orderId },
          data: {
            status: OrderStatus.CANCELLED,
            notes: reason ? `Cancelled: ${reason}` : 'Order cancelled',
            updatedAt: new Date(),
            updatedBy: actorId,
            deletedAt: new Date(),
          },
          include: {
            orderItems: {
              include: { product: true },
            },
            shippingAddress: true,
            billingAddress: true,
            paymentTransactions: true,
          },
        });

        logger.info(`Order cancelled: ${order.orderNumber}`);
        return updatedOrder;
      });
    } catch (error) {
      logger.error('Error cancelling order:', error);
      throw error;
    }
  }

  /**
   * Get orders list with filtering and pagination
   */
  static async getOrdersList(query: OrderListQuery): Promise<OrderListResponse> {
    try {
      const {
        userId,
        status,
        startDate,
        endDate,
        minAmount,
        maxAmount,
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = query;

      const page = Number(query.page) || 1;
      const limit = Number(query.limit) || 20;

      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = { deletedAt: null };

      if (userId) {
        where.userId = userId;
      }

      if (status) {
        where.status = status;
      }

      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = new Date(startDate);
        if (endDate) where.createdAt.lte = new Date(endDate);
      }

      if (minAmount !== undefined || maxAmount !== undefined) {
        where.totalAmount = {};
        if (minAmount !== undefined) where.totalAmount.gte = minAmount;
        if (maxAmount !== undefined) where.totalAmount.lte = maxAmount;
      }

      if (search) {
        where.OR = [
          { orderNumber: { contains: search, mode: 'insensitive' } },
          { notes: { contains: search, mode: 'insensitive' } },
        ];
      }

      // Get total count
      const total = await prisma.order.count({ where });

      // Get orders
      const orders = await prisma.order.findMany({
        where,
        include: {
          orderItems: {
            include: { product: true },
          },
          shippingAddress: true,
          billingAddress: true,
          paymentTransactions: true,
          user: {
            select: { firstName: true, lastName: true, email: true },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      });

      // Get summary statistics
      const [summaryStats, statusCounts] = await Promise.all([
        prisma.order.aggregate({
          where,
          _count: { id: true },
          _sum: { totalAmount: true },
        }),
        this.getOrderStatusCounts(where),
      ]);

      return {
        orders,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        summary: {
          totalOrders: summaryStats._count.id || 0,
          totalAmount: Number(summaryStats._sum.totalAmount) || 0,
          statusCounts,
        },
      };
    } catch (error) {
      logger.error('Error getting orders list:', error);
      throw error;
    }
  }

  /**
   * Get user orders
   */
  static async getUserOrders(userId: string, page: number = 1, limit: number = 10): Promise<OrderSummary[]> {
    try {
      const orders = await prisma.order.findMany({
        where: { userId, deletedAt: null },
        include: {
          orderItems: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      });

      return orders.map(order => ({
        orderId: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: Number(order.totalAmount),
        itemCount: order.orderItems.length,
        createdAt: order.createdAt,
      }));
    } catch (error) {
      logger.error('Error getting user orders:', error);
      throw error;
    }
  }

  /**
   * Calculate order totals using dynamic configuration
   */
  private static calculateOrderTotals(
    orderItems: { productId: string; quantity: number }[],
    products: any[],
    userRegion: string = 'US',
  ): OrderCalculation {
    const subtotalAmount = orderItems.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      if (!product) {
        throw new Error(`Product ${item.productId} not found during price calculation`);
      }
      const price = Number(product.price);
      if (isNaN(price) || price < 0) {
        throw new Error(`Product "${product.name}" has invalid price: ${product.price}`);
      }
      return sum + (price * item.quantity);
    }, 0);

    // Get tax rate from config (supports regional variation)
    const taxRate = businessConfig.tax.byRegion[userRegion] || businessConfig.tax.defaultRate;
    const taxAmount = subtotalAmount * taxRate;

    // Get shipping amount from config
    const shippingAmount =
      subtotalAmount >= businessConfig.shipping.freeThreshold
        ? 0
        : businessConfig.shipping.standardCost;

    const discountAmount = 0; // Can be extended with discount code logic

    const totalAmount = subtotalAmount + taxAmount + shippingAmount - discountAmount;

    return {
      subtotalAmount,
      taxAmount,
      shippingAmount,
      discountAmount,
      totalAmount,
    };
  }

  /**
 * Generate unique order number
 * FIX-24: URL-safe, human-readable format: BRM-YYMMDD-XXXX
 */
  private static async generateOrderNumber(): Promise<string> {
    const now = new Date();
    const yy = now.getFullYear().toString().slice(-2);
    const mm = (now.getMonth() + 1).toString().padStart(2, '0');
    const dd = now.getDate().toString().padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();

    const orderNumber = `BRM-${yy}${mm}${dd}-${random}`;

    // Ensure uniqueness
    const existing = await prisma.order.findUnique({
      where: { orderNumber },
    });

    if (existing) {
      // Recursive call if collision (very unlikely)
      return this.generateOrderNumber();
    }

    return orderNumber;
  }

  /**
   * Handle status change logic
   */
  private static async handleStatusChange(order: OrderWithDetails, newStatus: OrderStatus, tx?: Prisma.TransactionClient): Promise<void> {
    try {
      switch (newStatus) {
        case OrderStatus.CONFIRMED:
          // Confirm inventory reservations
          for (const item of order.orderItems) {
            await InventoryService.confirmReservation(`order_${order.id}_${item.productId}`, tx);
          }
          break;

        case OrderStatus.CANCELLED:
          // Release inventory reservations
          for (const item of order.orderItems) {
            await InventoryService.releaseReservation(`order_${order.id}_${item.productId}`, tx);
          }
          break;

        case OrderStatus.DELIVERED:
          // Order completed - no additional action needed
          break;

        default:
          // No specific action for other statuses
          break;
      }
    } catch (error) {
      logger.error('Error handling status change:', error);
      // Don't throw here to avoid breaking the main flow
    }
  }

  /**
   * Get order status counts
   */
  private static async getOrderStatusCounts(where: any): Promise<Record<OrderStatus, number>> {
    const statusCounts = await prisma.order.groupBy({
      by: ['status'],
      where,
      _count: { status: true },
    });

    const result: Record<OrderStatus, number> = {
      [OrderStatus.PENDING]: 0,
      [OrderStatus.CONFIRMED]: 0,
      [OrderStatus.PROCESSING]: 0,
      [OrderStatus.SHIPPED]: 0,
      [OrderStatus.DELIVERED]: 0,
      [OrderStatus.CANCELLED]: 0,
      [OrderStatus.REFUNDED]: 0,
    };

    statusCounts.forEach(item => {
      result[item.status] = item._count.status;
    });

    return result;
  }

  /**
   * Generate a PDF invoice buffer for a given order
   */
  static async generateInvoicePdf(orderId: string): Promise<Buffer> {
    const order = await this.getOrderById(orderId);
    if (!order) throw new Error('Order not found');

    const currency = businessConfig.currency.symbol;

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      // Header
      doc.fontSize(22).font('Helvetica-Bold').text('Titan Forge Metals', 50, 50);
      doc.fontSize(10).font('Helvetica').fillColor('#555')
        .text('admin@titanforgemetals.co.uk', 50, 78)
        .text('+44 7341 725333', 50, 92);

      doc.fontSize(22).font('Helvetica-Bold').fillColor('#000')
        .text('INVOICE', 400, 50, { align: 'right' });
      doc.fontSize(10).font('Helvetica').fillColor('#555')
        .text(`Order #${order.orderNumber}`, 400, 78, { align: 'right' })
        .text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-GB')}`, 400, 92, { align: 'right' })
        .text(`Status: ${order.status}`, 400, 106, { align: 'right' });

      // Divider
      doc.moveTo(50, 130).lineTo(545, 130).strokeColor('#ddd').stroke();

      // Shipping address
      if (order.shippingAddress) {
        doc.fillColor('#000').fontSize(11).font('Helvetica-Bold').text('Deliver To:', 50, 145);
        doc.fontSize(10).font('Helvetica').fillColor('#333')
          .text(`${(order.shippingAddress as any).firstName ?? ''} ${(order.shippingAddress as any).lastName ?? ''}`.trim(), 50, 162)
          .text((order.shippingAddress as any).addressLine1 ?? '', 50, 176)
          .text(`${(order.shippingAddress as any).city ?? ''}, ${(order.shippingAddress as any).state ?? ''} ${(order.shippingAddress as any).postalCode ?? (order.shippingAddress as any).zipCode ?? ''}`.trim(), 50, 190)
          .text((order.shippingAddress as any).country ?? '', 50, 204);
      }

      // Items table
      const tableTop = 240;
      doc.fillColor('#f0f0f0').rect(50, tableTop, 495, 20).fill();
      doc.fillColor('#000').fontSize(10).font('Helvetica-Bold')
        .text('Product', 55, tableTop + 5)
        .text('SKU', 270, tableTop + 5)
        .text('Qty', 360, tableTop + 5)
        .text('Unit Price', 400, tableTop + 5)
        .text('Total', 490, tableTop + 5, { align: 'right', width: 55 });

      let y = tableTop + 28;
      doc.font('Helvetica').fontSize(10).fillColor('#333');
      for (const item of order.orderItems) {
        doc.text((item as any).product?.name ?? 'Unknown', 55, y, { width: 210 });
        doc.text((item as any).product?.sku ?? '-', 270, y, { width: 85 });
        doc.text(String(item.quantity), 360, y, { width: 35 });
        doc.text(`${currency}${Number(item.unitPrice).toFixed(2)}`, 400, y, { width: 80 });
        doc.text(`${currency}${Number(item.totalPrice).toFixed(2)}`, 490, y, { align: 'right', width: 55 });
        y += 20;

        // Row divider
        doc.moveTo(50, y - 2).lineTo(545, y - 2).strokeColor('#eee').stroke();
      }

      // Totals
      y += 10;
      doc.moveTo(350, y).lineTo(545, y).strokeColor('#ddd').stroke();
      y += 10;

      const addTotalRow = (label: string, value: number, bold = false) => {
        doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(10).fillColor('#333')
          .text(label, 350, y)
          .text(`${currency}${value.toFixed(2)}`, 490, y, { align: 'right', width: 55 });
        y += 18;
      };

      addTotalRow('Subtotal', Number(order.subtotalAmount));
      addTotalRow('Tax', Number(order.taxAmount));
      addTotalRow('Shipping', Number(order.shippingAmount));
      doc.moveTo(350, y).lineTo(545, y).strokeColor('#ddd').stroke();
      y += 6;
      addTotalRow('Total', Number(order.totalAmount), true);

      // Footer
      doc.fontSize(9).fillColor('#888')
        .text('Thank you for your business.', 50, 760, { align: 'center', width: 495 });

      doc.end();
    });
  }

  /**
   * Get order analytics
   */
  static async getOrderAnalytics(startDate?: Date, endDate?: Date): Promise<{
    totalOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
    statusBreakdown: Record<OrderStatus, number>;
    dailyStats: Array<{
      date: string;
      orders: number;
      revenue: number;
    }>;
  }> {
    try {
      const where: any = {};
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = startDate;
        if (endDate) where.createdAt.lte = endDate;
      }

      const [summary, statusBreakdown] = await Promise.all([
        prisma.order.aggregate({
          where,
          _count: { id: true },
          _sum: { totalAmount: true },
          _avg: { totalAmount: true },
        }),
        this.getOrderStatusCounts(where),
      ]);

      // Get daily stats (simplified - you might want to use raw SQL for better performance)
      const dailyStats: Array<{ date: string; orders: number; revenue: number }> = [];

      return {
        totalOrders: summary._count.id || 0,
        totalRevenue: Number(summary._sum.totalAmount) || 0,
        averageOrderValue: Number(summary._avg.totalAmount) || 0,
        statusBreakdown,
        dailyStats,
      };
    } catch (error) {
      logger.error('Error getting order analytics:', error);
      throw error;
    }
  }
}