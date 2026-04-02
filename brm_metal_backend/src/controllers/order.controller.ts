import { Request, Response } from 'express';
import { OrderService } from '@/services/order.service';
import { RoleName } from '@prisma/client';
import { ApiResponse } from '@/utils/api-response';
import { logger } from '@/config/logger';
import { prisma } from '@/config/database';

export const OrderController = {
  async listOrders(req: Request, res: Response) {
    try {
      const query = req.query;
      const user = req.user;

      // If user is customer, filter by their userId
      const isCustomer = user?.roles?.includes(RoleName.CUSTOMER) &&
        !user?.roles?.includes(RoleName.ADMIN) &&
        !user?.roles?.includes(RoleName.MANAGER) &&
        !user?.roles?.includes(RoleName.STAFF);

      const filters: any = isCustomer ? { ...query, userId: user?.userId } : { ...query };

      // Ensure page and limit are numbers if present in query
      if (filters.page) filters.page = Number(filters.page);
      if (filters.limit) filters.limit = Number(filters.limit);

      const result = await OrderService.getOrdersList(filters);
      ApiResponse.success(res, result);
    } catch (error) {
      logger.error('List orders error:', error);
      ApiResponse.error(res, 'Failed to list orders', 500, error);
    }
  },

  async getOrder(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = req.user;

      const order = await OrderService.getOrderById(id);
      if (!order) {
        ApiResponse.notFound(res, 'Not found');
        return;
      }

      // Check if customer is trying to access someone else's order
      const isCustomer = user?.roles?.includes(RoleName.CUSTOMER) &&
        !user?.roles?.includes(RoleName.ADMIN) &&
        !user?.roles?.includes(RoleName.MANAGER) &&
        !user?.roles?.includes(RoleName.STAFF);

      if (isCustomer && order.userId !== user?.userId) {
        ApiResponse.forbidden(res, 'Access denied');
        return;
      }

      ApiResponse.success(res, order);
    } catch (error) {
      logger.error('Get order error:', error);
      ApiResponse.error(res, 'Failed to get order', 500, error);
    }
  },

  async createOrder(req: Request, res: Response) {
    try {
      const data = req.body;
      const actorId = req.user?.userId || 'system';
      if (!req.user?.userId) {
        ApiResponse.unauthorized(res, 'You must be logged in to place an order');
        return;
      }
      if (!data.shippingAddressId || !data.billingAddressId) {
        ApiResponse.error(res, 'Invalid shipping or billing address', 400, null);
        return;
      }
      if (!Array.isArray(data.orderItems) || data.orderItems.length === 0) {
        ApiResponse.error(res, 'Order must contain at least one item', 400, null);
        return;
      }
      data.userId = req.user.userId;
      const order = await OrderService.createOrder(data, actorId);
      ApiResponse.created(res, order, 'Order created successfully');
    } catch (error: any) {
      // Log full error details for debugging (Prisma and others)
      const errDetail = {
        name: error?.name,
        message: error?.message,
        code: error?.code,
        meta: error?.meta,
        stack: error?.stack,
      };
      logger.error('Create order error:', errDetail);
      // Extract a user-facing message from various error shapes (Error, Prisma, string)
      const rawMessage =
        (typeof error?.message === 'string' && error.message) ||
        (typeof error === 'string' ? error : '') ||
        (error?.meta?.cause != null ? String(error.meta.cause) : '');
      let message: string = rawMessage;
      if (!message) {
        // Prisma / DB errors often have code; avoid generic "Failed to create order" without context
        if (error?.code === 'P2003') message = 'Invalid reference (address or product). Please check your delivery details and try again.';
        else if (error?.code === 'P2002') message = 'A conflict occurred (e.g. duplicate). Please refresh and try again.';
        else message = 'We couldn\'t save your order. Please contact support with your transaction reference.';
      }
      const isValidation = message.includes('not found') || message.includes('Invalid') ||
        message.includes('does not belong') || message.includes('Insufficient inventory') ||
        message.includes('inventory') || message.includes('KYC') ||
        message.includes('reference');
      const statusCode = isValidation ? 400 : 500;
      ApiResponse.error(res, message, statusCode, error);
    }
  },

  async updateOrder(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = req.body;
      const actorId = req.user?.userId || 'system';
      const order = await OrderService.updateOrder(id, data, actorId);
      ApiResponse.success(res, order, 'Order updated successfully');
    } catch (error) {
      logger.error('Update order error:', error);
      ApiResponse.error(res, 'Failed to update order', 500, error);
    }
  },

  async updateOrderStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;
      const order = await OrderService.updateOrderStatus(id, status, notes);
      ApiResponse.success(res, order, 'Order status updated successfully');
    } catch (error) {
      logger.error('Update order status error:', error);
      ApiResponse.error(res, 'Failed to update order status', 500, error);
    }
  },

  async cancelOrder(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const actorId = req.user?.userId || 'system';
      const { reason } = req.body;
      const order = await OrderService.cancelOrder(id, actorId, reason);
      ApiResponse.success(res, order, 'Order cancelled successfully');
    } catch (error) {
      logger.error('Cancel order error:', error);
      ApiResponse.error(res, 'Failed to cancel order', 500, error);
    }
  },

  /**
   * Customer-facing cancel — only allowed on PENDING, CONFIRMED, PROCESSING
   * DELETE /api/v1/orders/:id
   */
  async cancelOrderByCustomer(req: Request, res: Response) {
    const CANCELLABLE = [RoleName.ADMIN, RoleName.MANAGER, RoleName.STAFF];
    const CANCELLABLE_STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING'];

    try {
      const { id } = req.params;
      const user = req.user;
      if (!user) { ApiResponse.unauthorized(res, 'Authentication required'); return; }

      const isAdminOrStaff = CANCELLABLE.some(r => user.roles?.includes(r));

      const order = await prisma.order.findFirst({ where: { id, deletedAt: null } });
      if (!order) { ApiResponse.notFound(res, 'Order not found'); return; }

      if (!isAdminOrStaff && order.userId !== user.userId) {
        res.status(403).json({ success: false, message: 'You do not have permission to cancel this order' });
        return;
      }

      if (!isAdminOrStaff && !CANCELLABLE_STATUSES.includes(order.status)) {
        res.status(400).json({
          success: false,
          message: `Cannot cancel an order with status "${order.status}". Only PENDING, CONFIRMED or PROCESSING orders can be cancelled.`,
        });
        return;
      }

      const { reason } = req.body;
      const cancelled = await OrderService.cancelOrder(id, user.userId, reason);
      ApiResponse.success(res, cancelled, 'Order cancelled successfully');
    } catch (error) {
      logger.error('Cancel order by customer error:', error);
      ApiResponse.error(res, 'Failed to cancel order', 500, error);
    }
  },

  async getOrderInvoice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = req.user;

      const order = await OrderService.getOrderById(id);
      if (!order) { ApiResponse.notFound(res, 'Order not found'); return; }

      const isCustomer = user?.roles?.includes(RoleName.CUSTOMER) &&
        !user?.roles?.includes(RoleName.ADMIN) &&
        !user?.roles?.includes(RoleName.MANAGER) &&
        !user?.roles?.includes(RoleName.STAFF);

      if (isCustomer && order.userId !== user?.userId) {
        ApiResponse.forbidden(res, 'Access denied');
        return;
      }

      const pdfBuffer = await OrderService.generateInvoicePdf(id);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Invoice-${order.orderNumber}.pdf"`);
      res.setHeader('Content-Length', pdfBuffer.length);
      res.end(pdfBuffer);
    } catch (error) {
      logger.error('Get order invoice error:', error);
      ApiResponse.error(res, 'Failed to generate invoice', 500, error);
    }
  },

  /**
   * Unified order search — returns matching buy orders and sell orders.
   * Admins/staff can search all customers. Customers only see their own.
   *
   * GET /api/v1/orders/search?q=BRM-00005        (customer ID)
   * GET /api/v1/orders/search?q=user@example.com (email)
   * GET /api/v1/orders/search?q=BRM-260318-1234  (order number)
   * GET /api/v1/orders/search?q=SLL-xxx          (sell order number)
   */
  async searchOrders(req: Request, res: Response) {
    try {
      const { q, page = 1, limit = 10 } = req.query;
      const user = req.user;

      if (!q || String(q).trim() === '') {
        res.status(400).json({ success: false, message: 'Query parameter `q` is required' });
        return;
      }

      const term = String(q).trim();
      const skip = (Number(page) - 1) * Number(limit);
      const take = Number(limit);

      const isAdminOrStaff =
        user?.roles?.includes(RoleName.ADMIN) ||
        user?.roles?.includes(RoleName.MANAGER) ||
        user?.roles?.includes(RoleName.STAFF);

      // Resolve userId scope — customers are restricted to themselves
      let scopedUserId: string | undefined = isAdminOrStaff ? undefined : user?.userId;

      // If searching by email or customerId, resolve to a userId (admin only)
      if (isAdminOrStaff) {
        const isEmail = term.includes('@');
        const isCustomerId = /^BRM-\d{5}$/i.test(term);

        if (isEmail || isCustomerId) {
          const found = await prisma.user.findFirst({
            where: isEmail ? { email: term } : { customerId: term.toUpperCase() },
            select: { id: true },
          });
          if (!found) {
            ApiResponse.success(res, { buyOrders: [], sellOrders: [], total: 0 }, 'No customer found');
            return;
          }
          scopedUserId = found.id;
        }
      }

      // Determine whether term looks like an order number
      const isBuyOrderNumber = /^BRM-/i.test(term) && !(/^BRM-\d{5}$/.test(term));
      const isSellOrderNumber = /^SLL-/i.test(term);

      // Build buy order where clause
      const buyWhere: any = { deletedAt: null };
      if (scopedUserId) buyWhere.userId = scopedUserId;
      if (isBuyOrderNumber) buyWhere.orderNumber = { contains: term, mode: 'insensitive' };

      // Build sell order where clause
      const sellWhere: any = { deletedAt: null };
      if (scopedUserId) sellWhere.userId = scopedUserId;
      if (isSellOrderNumber) sellWhere.orderNumber = { contains: term, mode: 'insensitive' };

      const [buyOrders, buyTotal, sellOrders, sellTotal] = await Promise.all([
        prisma.order.findMany({
          where: buyWhere,
          include: {
            orderItems: { include: { product: { select: { name: true, sku: true } } } },
            user: { select: { email: true, firstName: true, lastName: true, customerId: true } },
          },
          orderBy: { createdAt: 'desc' },
          take,
          skip,
        }),
        prisma.order.count({ where: buyWhere }),
        prisma.sellOrder.findMany({
          where: sellWhere,
          include: {
            user: { select: { email: true, firstName: true, lastName: true, customerId: true } },
          },
          orderBy: { createdAt: 'desc' },
          take,
          skip,
        }),
        prisma.sellOrder.count({ where: sellWhere }),
      ]);

      ApiResponse.success(res, {
        query: term,
        buyOrders,
        buyTotal,
        sellOrders,
        sellTotal,
        total: buyTotal + sellTotal,
        pagination: { page: Number(page), limit: take },
      });
    } catch (error) {
      logger.error('Search orders error:', error);
      ApiResponse.error(res, 'Failed to search orders', 500, error);
    }
  },
};
