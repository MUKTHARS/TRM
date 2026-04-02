import { Request, Response } from 'express';
import { CartService } from '@/services/cart.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';
import { AddToCartRequest, UpdateCartItemRequest } from '@/types/cart';

export class CartController {
  /**
   * Get user's cart
   */
  static async getCart(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const result = await CartService.getCartWithDetails(req.user.userId);
      ApiResponse.success(res, result, 'Cart retrieved successfully');
    } catch (error) {
      logger.error('Get cart controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve cart', 500, error);
    }
  }

  /**
   * Add item to cart
   */
  static async addToCart(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const addToCartData: AddToCartRequest = req.body;
      const cart = await CartService.addToCart(req.user.userId, addToCartData);
      ApiResponse.success(res, { cart }, 'Item added to cart successfully');
    } catch (error) {
      logger.error('Add to cart controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('not found') || error.message.includes('inactive')) {
          ApiResponse.notFound(res, 'Product not found or inactive');
          return;
        }
        if (error.message.includes('available')) {
          ApiResponse.badRequest(res, error.message);
          return;
        }
      }
      ApiResponse.error(res, 'Failed to add item to cart', 500, error);
    }
  }

  /**
   * Update cart item
   */
  static async updateCartItem(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { cartItemId } = req.params;
      const updateData: UpdateCartItemRequest = req.body;

      const cart = await CartService.updateCartItem(req.user.userId, cartItemId, updateData);
      ApiResponse.success(res, { cart }, 'Cart item updated successfully');
    } catch (error) {
      logger.error('Update cart item controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          ApiResponse.notFound(res, 'Cart item not found');
          return;
        }
        if (error.message.includes('available')) {
          ApiResponse.badRequest(res, error.message);
          return;
        }
      }
      ApiResponse.error(res, 'Failed to update cart item', 500, error);
    }
  }

  /**
   * Remove item from cart
   */
  static async removeFromCart(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { cartItemId } = req.params;
      const cart = await CartService.removeFromCart(req.user.userId, cartItemId);
      ApiResponse.success(res, { cart }, 'Item removed from cart successfully');
    } catch (error) {
      logger.error('Remove from cart controller error:', error);

      if (error instanceof Error && error.message.includes('not found')) {
        ApiResponse.notFound(res, 'Cart item not found');
        return;
      }
      ApiResponse.error(res, 'Failed to remove item from cart', 500, error);
    }
  }

  /**
   * Clear cart
   */
  static async clearCart(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      await CartService.clearCart(req.user.userId);
      ApiResponse.success(res, null, 'Cart cleared successfully');
    } catch (error) {
      logger.error('Clear cart controller error:', error);
      ApiResponse.error(res, 'Failed to clear cart', 500, error);
    }
  }

  /**
   * Validate cart
   */
  static async validateCart(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const validation = await CartService.validateCart(req.user.userId);
      ApiResponse.success(res, validation, 'Cart validation completed');
    } catch (error) {
      logger.error('Validate cart controller error:', error);
      ApiResponse.error(res, 'Failed to validate cart', 500, error);
    }
  }

  /**
   * Merge guest cart into authenticated user's cart (single request)
   */
  static async mergeCart(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { items } = req.body as { items: Array<{ productId: string; quantity: number }> };
      const cart = await CartService.mergeGuestCart(req.user.userId, items || []);
      ApiResponse.success(res, { cart }, 'Cart merged successfully');
    } catch (error) {
      logger.error('Merge cart controller error:', error);
      ApiResponse.error(res, 'Failed to merge cart', 500, error);
    }
  }

  /**
   * Get cart item count
   */
  static async getCartItemCount(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const itemCount = await CartService.getCartItemCount(req.user.userId);
      ApiResponse.success(res, { itemCount }, 'Cart item count retrieved successfully');
    } catch (error) {
      logger.error('Get cart item count controller error:', error);
      ApiResponse.error(res, 'Failed to get cart item count', 500, error);
    }
  }
}