import { Request, Response } from 'express';
import { SellOrderService } from '@/services/sell-order.service';
import { logger } from '@/config/logger';
import { prisma } from '@/config/database';
import { SellOrderStatus, MetalType } from '@prisma/client';
import { ApiResponse } from '@/utils/api-response';

export class SellOrderController {
  /**
   * Create a new sell order
   */

static async createSellOrder(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      ApiResponse.unauthorized(res, 'Authentication required. Please login to sell items.');
      return;
    }

    // Handle the new multi-step sell request
    if (req.body.shippingMethod) {
      // This is the new multi-step flow
      const requestData = {
        userId: req.user.userId,
        ...req.body
      };

      const orders = await SellOrderService.createComplexSellOrder(requestData, req.user.userId);

      ApiResponse.created(res, { 
        orders,
        message: 'Sell request submitted successfully. Shipping method: ' + req.body.shippingMethod 
      }, 'Sell orders created successfully');
      return;
    }

    // Fallback to legacy flow if no shipping method (for backward compatibility)
    const orderData = {
      userId: req.body.userId || req.user.userId,
      metalType: req.body.metalType,
      items: req.body.items,
      shippingAddressId: req.body.shippingAddressId,
      notes: req.body.notes,
    };

    // Validate required fields for legacy flow
    if (!orderData.metalType || !orderData.items || !orderData.shippingAddressId) {
      ApiResponse.badRequest(res, 'Metal type, items, and shipping address are required');
      return;
    }

    const order = await SellOrderService.createSellOrder(orderData, req.user.userId);
    ApiResponse.created(res, { order }, 'Sell order created successfully');
  } catch (error) {
    logger.error('Create sell order controller error:', error);

    if (error instanceof Error) {
      if (error.message.includes('KYC verification required')) {
        ApiResponse.forbidden(res, error.message);
        return;
      }

      if (error.message.includes('not found') || error.message.includes('Invalid')) {
        ApiResponse.badRequest(res, error.message);
        return;
      }
    }
    ApiResponse.error(res, 'Failed to create sell order', 500, error);
  }
}

  /**
   * Get sell order by ID
   */
  static async getSellOrder(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { orderId } = req.params;
      const order = await SellOrderService.getSellOrderById(orderId, req.user.userId);

      if (!order) {
        ApiResponse.notFound(res, 'Sell order not found');
        return;
      }

      ApiResponse.success(res, { order }, 'Sell order retrieved successfully');
    } catch (error) {
      logger.error('Get sell order controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve sell order', 500, error);
    }
  }

  /**
   * List sell orders
   */
  static async listSellOrders(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const filters: any = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 20,
      };

      // Customers can only see their own orders
      // Admin/Staff can see all orders
      const user = await prisma.user.findUnique({
        where: { id: req.user.userId },
        include: { role: true },
      });

      if (user?.role?.name === 'CUSTOMER') {
        filters.userId = req.user.userId;
      }

      if (req.query.status) {
        filters.status = req.query.status as SellOrderStatus;
      }

      if (req.query.metalType) {
        filters.metalType = req.query.metalType as MetalType;
      }

      const result = await SellOrderService.listSellOrders(filters);
      ApiResponse.success(res, result, 'Sell orders retrieved successfully');
    } catch (error) {
      logger.error('List sell orders controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve sell orders', 500, error);
    }
  }

  /**
   * Update sell order
   */
  static async updateSellOrder(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { orderId } = req.params;
      const updateData = req.body;

      const order = await SellOrderService.updateSellOrder(orderId, updateData, req.user.userId);
      ApiResponse.success(res, { order }, 'Sell order updated successfully');
    } catch (error) {
      logger.error('Update sell order controller error:', error);

      if (error instanceof Error && error.message.includes('not found')) {
        ApiResponse.notFound(res, error.message);
        return;
      }
      ApiResponse.error(res, 'Failed to update sell order', 500, error);
    }
  }

  /**
   * Cancel a sell order — customers can cancel their own PENDING / QUOTE_ACCEPTED / SHIPPED orders
   * DELETE /api/v1/sell-orders/:orderId
   */
  static async cancelSellOrder(req: Request, res: Response) {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { orderId } = req.params;
      const isAdmin =
        req.user.roles.includes('ADMIN' as any) ||
        req.user.roles.includes('MANAGER' as any) ||
        req.user.roles.includes('STAFF' as any);

      const order = await SellOrderService.cancelSellOrder(orderId, req.user.userId, isAdmin);
      ApiResponse.success(res, { order }, 'Sell order cancelled successfully');
    } catch (error) {
      logger.error('Cancel sell order error:', error);

      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          ApiResponse.notFound(res, error.message);
          return;
        }
        if (error.message.includes('Cannot cancel') || error.message.includes('permission')) {
          res.status(400).json({ success: false, message: error.message });
          return;
        }
      }
      ApiResponse.error(res, 'Failed to cancel sell order', 500, error);
    }
  }
}

