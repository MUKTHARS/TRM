import { Request, Response } from 'express';
import { prisma } from '@/config/database';
import { ApiResponse } from '@/utils/api-response';
import { logger } from '@/config/logger';

export const BotController = {
  /**
   * Unified search across buy + sell orders.
   * GET /api/v1/bot/orders/search?q=<email|BRM-00001|orderNumber>&page=1&limit=10
   */
  async searchOrders(req: Request, res: Response) {
    try {
      const { q, customerEmail, customerId: customerIdParam, page = 1, limit = 10 } = req.query;

      if (!q || String(q).trim() === '') {
        res.status(400).json({ success: false, message: 'Query parameter `q` is required' });
        return;
      }

      const term = String(q).trim();
      const skip = (Number(page) - 1) * Number(limit);
      const take = Number(limit);

      const isEmail = term.includes('@');
      const isCustomerId = /^BRM-\d{5}$/i.test(term);
      const isBuyOrderNumber = /^BRM-/i.test(term) && !isCustomerId;
      const isSellOrderNumber = /^S(O|LL)-/i.test(term);
      const isOrderNumber = isBuyOrderNumber || isSellOrderNumber;

      // Order number searches MUST include customerEmail or customerId for ownership verification
      if (isOrderNumber && !customerEmail && !customerIdParam) {
        res.status(400).json({ success: false, message: 'customerEmail or customerId is required when searching by order number' });
        return;
      }

      let scopedUserId: string | undefined;

      if (isOrderNumber) {
        // Verify ownership via customerEmail or customerId
        const verifyEmail = customerEmail ? String(customerEmail).trim() : null;
        const verifyCustomerId = customerIdParam ? String(customerIdParam).trim().toUpperCase() : null;
        const found = await prisma.user.findFirst({
          where: verifyEmail ? { email: verifyEmail } : { customerId: verifyCustomerId! },
          select: { id: true },
        });
        if (!found) {
          ApiResponse.success(res, { query: term, buyOrders: [], sellOrders: [], total: 0 });
          return;
        }
        scopedUserId = found.id;
      } else if (isEmail) {
        const found = await prisma.user.findFirst({ where: { email: term }, select: { id: true } });
        if (!found) {
          ApiResponse.success(res, { query: term, buyOrders: [], sellOrders: [], total: 0 });
          return;
        }
        scopedUserId = found.id;
      } else if (isCustomerId) {
        const found = await prisma.user.findFirst({ where: { customerId: term.toUpperCase() }, select: { id: true } });
        if (!found) {
          ApiResponse.success(res, { query: term, buyOrders: [], sellOrders: [], total: 0 });
          return;
        }
        scopedUserId = found.id;
      }

      const buyWhere: any = { deletedAt: null };
      if (scopedUserId) buyWhere.userId = scopedUserId;
      if (isBuyOrderNumber) buyWhere.orderNumber = { contains: term, mode: 'insensitive' };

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
        buyOrders: buyOrders.map(formatOrder),
        buyTotal,
        sellOrders: sellOrders.map(formatSellOrder),
        sellTotal,
        total: buyTotal + sellTotal,
        pagination: { page: Number(page), limit: take },
      });
    } catch (error) {
      logger.error('Bot search orders error:', error);
      ApiResponse.error(res, 'Search failed', 500, error);
    }
  },

  /**
   * Look up buy orders by email or order number.
   * GET /api/v1/bot/orders?email=x&orderNumber=BRM-xxx&page=1&limit=5
   */
  async lookupOrders(req: Request, res: Response) {
    try {
      const { email, customerId: customerIdParam, orderNumber, page = 1, limit = 5 } = req.query;

      if (!email && !customerIdParam && !orderNumber) {
        res.status(400).json({ success: false, message: 'Provide at least email, customerId, or orderNumber' });
        return;
      }

      if (orderNumber) {
        // email or customerId required for ownership verification
        if (!email && !customerIdParam) {
          res.status(400).json({ success: false, message: 'email or customerId is required when searching by order number' });
          return;
        }
        const verifyEmail = email ? String(email) : null;
        const verifyCustomerId = customerIdParam ? String(customerIdParam).toUpperCase() : null;
        const owner = await prisma.user.findFirst({
          where: verifyEmail ? { email: verifyEmail } : { customerId: verifyCustomerId! },
          select: { id: true },
        });
        if (!owner) {
          res.status(404).json({ success: false, message: 'Order not found' });
          return;
        }
        const order = await prisma.order.findFirst({
          where: { orderNumber: String(orderNumber), userId: owner.id, deletedAt: null },
          include: {
            orderItems: { include: { product: { select: { name: true, sku: true } } } },
            user: { select: { email: true, firstName: true, lastName: true, customerId: true } },
          },
        });
        if (!order) {
          res.status(404).json({ success: false, message: 'Order not found' });
          return;
        }
        return ApiResponse.success(res, { order: formatOrder(order) });
      }

      const verifyEmail = email ? String(email) : null;
      const verifyCustomerId = customerIdParam ? String(customerIdParam).toUpperCase() : null;
      const user = await prisma.user.findFirst({
        where: verifyEmail ? { email: verifyEmail } : { customerId: verifyCustomerId! },
        select: { id: true, email: true, firstName: true, lastName: true, customerId: true, kycStatus: true },
      });
      if (!user) {
        res.status(404).json({ success: false, message: `No customer found with email ${email}` });
        return;
      }

      const skip = (Number(page) - 1) * Number(limit);
      const [orders, total] = await Promise.all([
        prisma.order.findMany({
          where: { userId: user.id, deletedAt: null },
          include: { orderItems: { include: { product: { select: { name: true, sku: true } } } } },
          orderBy: { createdAt: 'desc' },
          take: Number(limit),
          skip,
        }),
        prisma.order.count({ where: { userId: user.id, deletedAt: null } }),
      ]);

      ApiResponse.success(res, {
        customer: user,
        orders: orders.map(formatOrder),
        pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
      });
    } catch (error) {
      logger.error('Bot order lookup error:', error);
      ApiResponse.error(res, 'Failed to look up orders', 500, error);
    }
  },

  /**
   * Look up sell orders by email or sell order number.
   * GET /api/v1/bot/sell-orders?email=x&orderNumber=SLL-xxx
   */
  async lookupSellOrders(req: Request, res: Response) {
    try {
      const { email, customerId: customerIdParam, orderNumber, page = 1, limit = 5 } = req.query;

      if (!email && !customerIdParam && !orderNumber) {
        res.status(400).json({ success: false, message: 'Provide at least email, customerId, or orderNumber' });
        return;
      }

      if (orderNumber) {
        // email or customerId required for ownership verification
        if (!email && !customerIdParam) {
          res.status(400).json({ success: false, message: 'email or customerId is required when searching by order number' });
          return;
        }
        const verifyEmail = email ? String(email) : null;
        const verifyCustomerId = customerIdParam ? String(customerIdParam).toUpperCase() : null;
        const owner = await prisma.user.findFirst({
          where: verifyEmail ? { email: verifyEmail } : { customerId: verifyCustomerId! },
          select: { id: true },
        });
        if (!owner) {
          res.status(404).json({ success: false, message: 'Order not found' });
          return;
        }
        const order = await prisma.sellOrder.findFirst({
          where: { orderNumber: String(orderNumber), userId: owner.id, deletedAt: null },
          include: { user: { select: { email: true, firstName: true, lastName: true, customerId: true } } },
        });
        if (!order) {
          res.status(404).json({ success: false, message: 'Order not found' });
          return;
        }
        return ApiResponse.success(res, { order: formatSellOrder(order) });
      }

      const veEmail = email ? String(email) : null;
      const veCustId = customerIdParam ? String(customerIdParam).toUpperCase() : null;
      const user = await prisma.user.findFirst({
        where: veEmail ? { email: veEmail } : { customerId: veCustId! },
        select: { id: true, email: true, firstName: true, lastName: true, customerId: true },
      });
      if (!user) {
        res.status(404).json({ success: false, message: 'Customer not found' });
        return;
      }

      const skip = (Number(page) - 1) * Number(limit);
      const [orders, total] = await Promise.all([
        prisma.sellOrder.findMany({
          where: { userId: user.id, deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: Number(limit),
          skip,
        }),
        prisma.sellOrder.count({ where: { userId: user.id, deletedAt: null } }),
      ]);

      ApiResponse.success(res, {
        customer: user,
        orders: orders.map(formatSellOrder),
        pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
      });
    } catch (error) {
      logger.error('Bot sell order lookup error:', error);
      ApiResponse.error(res, 'Failed to look up sell orders', 500, error);
    }
  },

  /**
   * Get a single buy order by internal ID.
   * GET /api/v1/bot/orders/:id?customerEmail=x OR ?customerId=BRM-00001
   */
  async getOrderById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { customerEmail, customerId: customerIdParam } = req.query;

      if (!customerEmail && !customerIdParam) {
        res.status(400).json({ success: false, message: 'customerEmail or customerId is required' });
        return;
      }

      const verifyEmail = customerEmail ? String(customerEmail) : null;
      const verifyCustomerId = customerIdParam ? String(customerIdParam).toUpperCase() : null;
      const owner = await prisma.user.findFirst({
        where: verifyEmail ? { email: verifyEmail } : { customerId: verifyCustomerId! },
        select: { id: true },
      });
      if (!owner) {
        res.status(404).json({ success: false, message: 'Order not found' });
        return;
      }

      const order = await prisma.order.findFirst({
        where: { id, userId: owner.id, deletedAt: null },
        include: {
          orderItems: { include: { product: { select: { name: true, sku: true } } } },
          user: { select: { email: true, firstName: true, lastName: true, customerId: true } },
        },
      });
      if (!order) {
        res.status(404).json({ success: false, message: 'Order not found' });
        return;
      }
      ApiResponse.success(res, { order: formatOrder(order) });
    } catch (error) {
      logger.error('Bot get order by id error:', error);
      ApiResponse.error(res, 'Failed to get order', 500, error);
    }
  },

  /**
   * Get a single sell order by internal ID.
   * GET /api/v1/bot/sell-orders/:id?customerEmail=x OR ?customerId=BRM-00001
   */
  async getSellOrderById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { customerEmail, customerId: customerIdParam } = req.query;

      if (!customerEmail && !customerIdParam) {
        res.status(400).json({ success: false, message: 'customerEmail or customerId is required' });
        return;
      }

      const verifyEmail = customerEmail ? String(customerEmail) : null;
      const verifyCustomerId = customerIdParam ? String(customerIdParam).toUpperCase() : null;
      const owner = await prisma.user.findFirst({
        where: verifyEmail ? { email: verifyEmail } : { customerId: verifyCustomerId! },
        select: { id: true },
      });
      if (!owner) {
        res.status(404).json({ success: false, message: 'Order not found' });
        return;
      }

      const order = await prisma.sellOrder.findFirst({
        where: { id, userId: owner.id, deletedAt: null },
        include: { user: { select: { email: true, firstName: true, lastName: true, customerId: true } } },
      });
      if (!order) {
        res.status(404).json({ success: false, message: 'Order not found' });
        return;
      }
      ApiResponse.success(res, { order: formatSellOrder(order) });
    } catch (error) {
      logger.error('Bot get sell order by id error:', error);
      ApiResponse.error(res, 'Failed to get sell order', 500, error);
    }
  },

  /**
   * Cancel a buy order on behalf of a customer.
   * DELETE /api/v1/bot/orders/:id?customerEmail=x OR ?customerId=BRM-00001
   * Only allowed for PENDING, CONFIRMED, PROCESSING statuses.
   */
  async cancelOrder(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { customerEmail, customerId: customerIdParam } = req.query;

      if (!customerEmail && !customerIdParam) {
        res.status(400).json({ success: false, message: 'customerEmail or customerId is required' });
        return;
      }

      const verifyEmail = customerEmail ? String(customerEmail) : null;
      const verifyCustomerId = customerIdParam ? String(customerIdParam).toUpperCase() : null;
      const owner = await prisma.user.findFirst({
        where: verifyEmail ? { email: verifyEmail } : { customerId: verifyCustomerId! },
        select: { id: true },
      });
      if (!owner) {
        res.status(404).json({ success: false, message: 'Order not found' });
        return;
      }

      const order = await prisma.order.findFirst({
        where: { id, userId: owner.id, deletedAt: null },
        select: { id: true, status: true, orderNumber: true },
      });
      if (!order) {
        res.status(404).json({ success: false, message: 'Order not found' });
        return;
      }

      const CANCELLABLE = ['PENDING', 'CONFIRMED', 'PROCESSING'];
      if (!CANCELLABLE.includes(order.status)) {
        res.status(400).json({
          success: false,
          message: `Order cannot be cancelled in status ${order.status}. Only PENDING, CONFIRMED or PROCESSING orders can be cancelled.`,
        });
        return;
      }

      await prisma.order.update({ where: { id }, data: { status: 'CANCELLED' } });
      ApiResponse.success(res, { message: `Order ${order.orderNumber} has been cancelled.`, orderNumber: order.orderNumber });
    } catch (error) {
      logger.error('Bot cancel order error:', error);
      ApiResponse.error(res, 'Failed to cancel order', 500, error);
    }
  },

  /**
   * Cancel a sell order on behalf of a customer.
   * DELETE /api/v1/bot/sell-orders/:id?customerEmail=x OR ?customerId=BRM-00001
   * Only allowed for PENDING, QUOTE_ACCEPTED, SHIPPED statuses.
   */
  async cancelSellOrder(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { customerEmail, customerId: customerIdParam } = req.query;

      if (!customerEmail && !customerIdParam) {
        res.status(400).json({ success: false, message: 'customerEmail or customerId is required' });
        return;
      }

      const verifyEmail = customerEmail ? String(customerEmail) : null;
      const verifyCustomerId = customerIdParam ? String(customerIdParam).toUpperCase() : null;
      const owner = await prisma.user.findFirst({
        where: verifyEmail ? { email: verifyEmail } : { customerId: verifyCustomerId! },
        select: { id: true },
      });
      if (!owner) {
        res.status(404).json({ success: false, message: 'Order not found' });
        return;
      }

      const order = await prisma.sellOrder.findFirst({
        where: { id, userId: owner.id, deletedAt: null },
        select: { id: true, status: true, orderNumber: true },
      });
      if (!order) {
        res.status(404).json({ success: false, message: 'Order not found' });
        return;
      }

      const CANCELLABLE = ['PENDING', 'QUOTE_ACCEPTED', 'SHIPPED'];
      if (!CANCELLABLE.includes(order.status)) {
        res.status(400).json({
          success: false,
          message: `Order cannot be cancelled in status ${order.status}. Only PENDING, QUOTE_ACCEPTED or SHIPPED orders can be cancelled.`,
        });
        return;
      }

      await prisma.sellOrder.update({ where: { id }, data: { status: 'CANCELLED' } });
      ApiResponse.success(res, { message: `Sell order ${order.orderNumber} has been cancelled.`, orderNumber: order.orderNumber });
    } catch (error) {
      logger.error('Bot cancel sell order error:', error);
      ApiResponse.error(res, 'Failed to cancel sell order', 500, error);
    }
  },

  /**
   * Look up a customer profile by email or customer ID (BRM-XXXXX).
   * GET /api/v1/bot/customer?email=x OR ?customerId=BRM-00001
   */
  async lookupCustomer(req: Request, res: Response) {
    try {
      const { email, customerId } = req.query;

      if (!email && !customerId) {
        res.status(400).json({ success: false, message: 'Provide email or customerId' });
        return;
      }

      const where = email ? { email: String(email) } : { customerId: String(customerId) };
      const user = await prisma.user.findUnique({
        where,
        select: {
          id: true, email: true, customerId: true,
          firstName: true, lastName: true,
          phoneNumber: true, kycStatus: true, isActive: true, createdAt: true,
          _count: { select: { orders: true, sellOrders: true } },
        },
      });

      if (!user) {
        res.status(404).json({ success: false, message: 'Customer not found' });
        return;
      }

      ApiResponse.success(res, { customer: user });
    } catch (error) {
      logger.error('Bot customer lookup error:', error);
      ApiResponse.error(res, 'Failed to look up customer', 500, error);
    }
  },
};

// ── Formatters ──────────────────────────────────────────────────────────────

function formatOrder(order: any) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    totalAmount: order.totalAmount,
    currency: order.currency ?? 'GBP',
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    customer: order.user ?? undefined,
    items: (order.orderItems ?? []).map((i: any) => ({
      productName: i.product?.name ?? i.productName,
      sku: i.product?.sku,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      totalPrice: i.totalPrice,
    })),
  };
}

function formatSellOrder(order: any) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    metalType: order.metalType,
    weight: order.weight,
    weightUnit: order.weightUnit,
    offeredPrice: order.offeredPrice,
    finalPrice: order.finalPrice,
    currency: order.currency ?? 'GBP',
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    customer: order.user ?? undefined,
  };
}
