import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import { businessConfig } from '@/config/business.config';
import { InventoryService } from './inventory.service';
import {
  CartWithItems,
  AddToCartRequest,
  UpdateCartItemRequest,
  CartSummary,
  CartItemWithDetails,
} from '@/types/cart';

export class CartService {
  /**
   * Get or create user's cart
   */
  static async getOrCreateCart(userId: string): Promise<CartWithItems> {
    try {
      let cart = await prisma.shoppingCart.findFirst({
        where: { userId, deletedAt: null },
        include: {
          items: {
            include: {
              product: true,
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!cart) {
        cart = await prisma.shoppingCart.create({
          data: { userId },
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        });
      }

      return cart;
    } catch (error) {
      logger.error('Error getting or creating cart:', error);
      throw error;
    }
  }

  /**
   * Add item to cart
   */
  static async addToCart(userId: string, addToCartData: AddToCartRequest): Promise<CartWithItems> {
    try {
      return await prisma.$transaction(async (tx) => {
        // Get or create cart
        let cart = await tx.shoppingCart.findFirst({
          where: { userId, deletedAt: null },
        });

        if (!cart) {
          cart = await tx.shoppingCart.create({
            data: { userId },
          });
        }

        // Check if product exists and is active
        const product = await tx.product.findFirst({
          where: {
            id: addToCartData.productId,
            isActive: true,
          },
        });

        if (!product) {
          throw new Error('Product not found or inactive');
        }

        // Check inventory availability
        const availability = await InventoryService.checkAvailability(
          addToCartData.productId,
          addToCartData.quantity,
        );

        if (!availability.available) {
          throw new Error(`Only ${availability.availableQuantity} units available`);
        }

        // Check if item already exists in cart
        const existingItem = await tx.cartItem.findFirst({
          where: {
            cartId: cart.id,
            productId: addToCartData.productId,
          },
        });

        if (existingItem) {
          // Update existing item
          const newQuantity = existingItem.quantity + addToCartData.quantity;

          // Check availability for new quantity
          const newAvailability = await InventoryService.checkAvailability(
            addToCartData.productId,
            newQuantity,
          );

          if (!newAvailability.available) {
            throw new Error(`Only ${newAvailability.availableQuantity} units available`);
          }

          await tx.cartItem.update({
            where: { id: existingItem.id },
            data: {
              quantity: newQuantity,
              updatedAt: new Date(),
            },
          });
        } else {
          // Create new cart item
          await tx.cartItem.create({
            data: {
              cartId: cart.id,
              productId: addToCartData.productId,
              quantity: addToCartData.quantity,
            },
          });
        }

        // Update cart timestamp
        await tx.shoppingCart.update({
          where: { id: cart.id },
          data: { updatedAt: new Date() },
        });

        // Return updated cart
        const updatedCart = await tx.shoppingCart.findUnique({
          where: { id: cart.id },
          include: {
            items: {
              include: {
                product: true,
              },
              orderBy: { createdAt: 'desc' },
            },
          },
        });

        if (!updatedCart) {
          throw new Error('Failed to retrieve updated cart');
        }

        logger.info(`Item added to cart: ${product.name} x${addToCartData.quantity}`);
        return updatedCart;
      });
    } catch (error) {
      logger.error('Error adding to cart:', error);
      throw error;
    }
  }

  /**
   * Update cart item quantity
   */
  static async updateCartItem(
    userId: string,
    cartItemId: string,
    updateData: UpdateCartItemRequest,
  ): Promise<CartWithItems> {
    try {
      return await prisma.$transaction(async (tx) => {
        // Get cart item and verify ownership
        const cartItem = await tx.cartItem.findFirst({
          where: {
            id: cartItemId,
            cart: { userId, deletedAt: null },
          },
          include: {
            cart: true,
            product: true,
          },
        });

        if (!cartItem) {
          throw new Error('Cart item not found');
        }

        if (updateData.quantity <= 0) {
          // Remove item if quantity is 0 or negative
          await tx.cartItem.delete({
            where: { id: cartItemId },
          });
        } else {
          // Check inventory availability
          const availability = await InventoryService.checkAvailability(
            cartItem.productId,
            updateData.quantity,
          );

          if (!availability.available) {
            throw new Error(`Only ${availability.availableQuantity} units available`);
          }

          // Update quantity
          await tx.cartItem.update({
            where: { id: cartItemId },
            data: {
              quantity: updateData.quantity,
              updatedAt: new Date(),
            },
          });
        }

        // Update cart timestamp
        await tx.shoppingCart.update({
          where: { id: cartItem.cartId },
          data: { updatedAt: new Date() },
        });

        // Return updated cart
        const updatedCart = await tx.shoppingCart.findUnique({
          where: { id: cartItem.cartId },
          include: {
            items: {
              include: {
                product: true,
              },
              orderBy: { createdAt: 'desc' },
            },
          },
        });

        if (!updatedCart) {
          throw new Error('Failed to retrieve updated cart');
        }

        logger.info(`Cart item updated: ${cartItem.product.name} -> ${updateData.quantity}`);
        return updatedCart;
      });
    } catch (error) {
      logger.error('Error updating cart item:', error);
      throw error;
    }
  }

  /**
   * Remove item from cart
   */
  static async removeFromCart(userId: string, cartItemId: string): Promise<CartWithItems> {
    try {
      return await prisma.$transaction(async (tx) => {
        // Get cart item and verify ownership
        const cartItem = await tx.cartItem.findFirst({
          where: {
            id: cartItemId,
            cart: { userId, deletedAt: null },
          },
          include: {
            cart: true,
            product: true,
          },
        });

        if (!cartItem) {
          throw new Error('Cart item not found');
        }

        // Remove item
        await tx.cartItem.delete({
          where: { id: cartItemId },
        });

        // Update cart timestamp
        await tx.shoppingCart.update({
          where: { id: cartItem.cartId },
          data: { updatedAt: new Date() },
        });

        // Return updated cart
        const updatedCart = await tx.shoppingCart.findUnique({
          where: { id: cartItem.cartId },
          include: {
            items: {
              include: {
                product: true,
              },
              orderBy: { createdAt: 'desc' },
            },
          },
        });

        if (!updatedCart) {
          throw new Error('Failed to retrieve updated cart');
        }

        logger.info(`Item removed from cart: ${cartItem.product.name}`);
        return updatedCart;
      });
    } catch (error) {
      logger.error('Error removing from cart:', error);
      throw error;
    }
  }

  /**
   * Clear entire cart
   */
  static async clearCart(userId: string): Promise<void> {
    try {
      await prisma.$transaction(async (tx) => {
        const cart = await tx.shoppingCart.findFirst({
          where: { userId, deletedAt: null },
        });

        if (cart) {
          await tx.cartItem.deleteMany({
            where: { cartId: cart.id },
          });

          await tx.shoppingCart.update({
            where: { id: cart.id },
            data: { updatedAt: new Date() },
          });
        }
      });

      logger.info(`Cart cleared for user: ${userId}`);
    } catch (error) {
      logger.error('Error clearing cart:', error);
      throw error;
    }
  }

  /**
   * Get cart with detailed item information
   */
  static async getCartWithDetails(userId: string): Promise<{
    cart: CartWithItems;
    items: CartItemWithDetails[];
    summary: CartSummary;
  }> {
    try {
      const cart = await this.getOrCreateCart(userId);

      // Get detailed item information with availability
      const itemsWithDetails: CartItemWithDetails[] = [];

      for (const item of cart.items) {
        const availability = await InventoryService.checkAvailability(
          item.productId,
          item.quantity,
        );

        const itemWithDetails: CartItemWithDetails = {
          ...item,
          subtotal: Number(item.product.price) * item.quantity,
          isAvailable: availability.available,
          availableQuantity: availability.availableQuantity,
        };

        itemsWithDetails.push(itemWithDetails);
      }

      // Calculate summary
      const summary = this.calculateCartSummary(itemsWithDetails);

      return {
        cart,
        items: itemsWithDetails,
        summary,
      };
    } catch (error) {
      logger.error('Error getting cart with details:', error);
      throw error;
    }
  }

  /**
   * Calculate cart summary using dynamic configuration
   */
  private static calculateCartSummary(
    items: CartItemWithDetails[],
    userRegion: string = 'UK',
  ): CartSummary {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);

    // Get tax rate from config (supports regional variation)
    const taxRate = businessConfig.tax.byRegion[userRegion] || businessConfig.tax.defaultRate;
    const estimatedTax = subtotal * taxRate;

    // Get shipping amount from config
    const estimatedShipping =
      subtotal >= businessConfig.shipping.freeThreshold
        ? 0
        : businessConfig.shipping.standardCost;

    const estimatedTotal = subtotal + estimatedTax + estimatedShipping;

    return {
      itemCount,
      subtotal,
      estimatedTax,
      estimatedShipping,
      estimatedTotal,
    };
  }

  /**
   * Validate cart before checkout
   */
  static async validateCart(userId: string): Promise<{
    isValid: boolean;
    errors: string[];
    unavailableItems: string[];
  }> {
    try {
      const cart = await this.getOrCreateCart(userId);
      const errors: string[] = [];
      const unavailableItems: string[] = [];

      if (cart.items.length === 0) {
        errors.push('Cart is empty');
        return { isValid: false, errors, unavailableItems };
      }

      // Check each item availability
      for (const item of cart.items) {
        if (!item.product.isActive) {
          errors.push(`Product ${item.product.name} is no longer available`);
          unavailableItems.push(item.product.name);
          continue;
        }

        const availability = await InventoryService.checkAvailability(
          item.productId,
          item.quantity,
        );

        if (!availability.available) {
          errors.push(
            `Only ${availability.availableQuantity} units of ${item.product.name} available (requested: ${item.quantity})`,
          );
          unavailableItems.push(item.product.name);
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
        unavailableItems,
      };
    } catch (error) {
      logger.error('Error validating cart:', error);
      throw error;
    }
  }

  /**
   * Get cart item count for user
   */
  static async getCartItemCount(userId: string): Promise<number> {
    try {
      const result = await prisma.cartItem.aggregate({
        where: {
          cart: { userId, deletedAt: null },
        },
        _sum: { quantity: true },
      });

      return result._sum.quantity || 0;
    } catch (error) {
      logger.error('Error getting cart item count:', error);
      throw error;
    }
  }

  /**
   * Merge guest cart with user cart (for when user logs in)
   */
  static async mergeGuestCart(userId: string, guestCartItems: AddToCartRequest[]): Promise<CartWithItems> {
    try {
      return await prisma.$transaction(async (tx) => {
        // Get or create user cart
        let userCart = await tx.shoppingCart.findFirst({
          where: { userId },
        });

        if (!userCart) {
          userCart = await tx.shoppingCart.create({
            data: { userId },
          });
        }

        // Add guest cart items to user cart
        for (const guestItem of guestCartItems) {
          // FIX-14: Check inventory availability before merging
          const inventory = await tx.inventory.findFirst({
            where: { productId: guestItem.productId },
          });

          if (inventory) {
            const availableQty = inventory.quantity - inventory.reservedQuantity;
            if (availableQty < guestItem.quantity) {
              logger.warn(
                `Skipping cart merge for product ${guestItem.productId}: ` +
                `requested ${guestItem.quantity}, available ${availableQty}`
              );
              continue; // Skip items that exceed available inventory
            }
          }

          // Check if item already exists in user cart
          const existingItem = await tx.cartItem.findFirst({
            where: {
              cartId: userCart.id,
              productId: guestItem.productId,
            },
          });

          if (existingItem) {
            // FIX-14: Also check combined quantity doesn't exceed availability
            const combinedQty = existingItem.quantity + guestItem.quantity;
            if (inventory && combinedQty > (inventory.quantity - inventory.reservedQuantity)) {
              logger.warn(
                `Skipping cart merge update for product ${guestItem.productId}: ` +
                `combined quantity ${combinedQty} exceeds available stock`
              );
              continue;
            }

            // Update quantity
            await tx.cartItem.update({
              where: { id: existingItem.id },
              data: {
                quantity: existingItem.quantity + guestItem.quantity,
                updatedAt: new Date(),
              },
            });
          } else {
            // Create new item
            await tx.cartItem.create({
              data: {
                cartId: userCart.id,
                productId: guestItem.productId,
                quantity: guestItem.quantity,
              },
            });
          }
        }

        // Update cart timestamp
        await tx.shoppingCart.update({
          where: { id: userCart.id },
          data: { updatedAt: new Date() },
        });

        // Return updated cart
        const updatedCart = await tx.shoppingCart.findUnique({
          where: { id: userCart.id },
          include: {
            items: {
              include: {
                product: true,
              },
              orderBy: { createdAt: 'desc' },
            },
          },
        });

        if (!updatedCart) {
          throw new Error('Failed to retrieve merged cart');
        }

        logger.info(`Guest cart merged for user: ${userId}`);
        return updatedCart;
      });
    } catch (error) {
      logger.error('Error merging guest cart:', error);
      throw error;
    }
  }

  /**
   * Clean up old carts (for maintenance)
   */
  static async cleanupOldCarts(daysOld: number = 30): Promise<void> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const result = await prisma.shoppingCart.deleteMany({
        where: {
          updatedAt: {
            lt: cutoffDate,
          },
          items: {
            none: {}, // Only delete empty carts
          },
        },
      });

      logger.info(`Cleaned up ${result.count} old empty carts`);
    } catch (error) {
      logger.error('Error cleaning up old carts:', error);
      throw error;
    }
  }
}