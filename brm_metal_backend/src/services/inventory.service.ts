import { prisma } from '@/config/database';
import { Prisma } from '@prisma/client';
import { businessConfig } from '@/config/business.config';
import { logger } from '@/config/logger';
import {
  InventoryWithProduct,
  UpdateInventoryRequest,
  InventoryAdjustmentRequest,
  InventoryReservationRequest,
  InventoryListQuery,
  InventoryListResponse,
} from '@/types/inventory';

export class InventoryService {
  /**
   * Get inventory by product ID
   */
  static async getInventoryByProductId(productId: string): Promise<InventoryWithProduct | null> {
    try {
      const inventory = await prisma.inventory.findFirst({
        where: { productId, deletedAt: null },
        include: {
          product: true,
        },
      });

      return inventory;
    } catch (error) {
      logger.error('Error getting inventory by product ID:', error);
      throw error;
    }
  }

  /**
   * Update inventory
   */
  static async updateInventory(productId: string, updateData: UpdateInventoryRequest): Promise<InventoryWithProduct> {
    try {
      const inventory = await prisma.inventory.upsert({
        where: { productId },
        create: {
          productId,
          quantity: updateData.quantity || 0,
          reservedQuantity: 0,
          lowStockThreshold: updateData.lowStockThreshold || 10,
          weight: updateData.weight != null ? updateData.weight : undefined,
          unit: updateData.unit ?? undefined,
          lastRestocked: updateData.quantity ? new Date() : undefined,
          updatedBy: updateData.updatedBy,
        },
        update: {
          ...(updateData.quantity !== undefined && { quantity: updateData.quantity }),
          ...(updateData.reservedQuantity !== undefined && { reservedQuantity: updateData.reservedQuantity }),
          ...(updateData.lowStockThreshold !== undefined && { lowStockThreshold: updateData.lowStockThreshold }),
          ...(updateData.weight !== undefined && { weight: updateData.weight }),
          ...(updateData.unit !== undefined && { unit: updateData.unit }),
          ...(updateData.quantity !== undefined && { lastRestocked: new Date() }),
          updatedAt: new Date(),
          updatedBy: updateData.updatedBy,
        },
        include: {
          product: true,
        },
      });

      // Clear cache
      await this.clearInventoryCache(productId);

      logger.info(`Inventory updated for product: ${productId}`);
      return inventory;
    } catch (error) {
      logger.error('Error updating inventory:', error);
      throw error;
    }
  }

  /**
   * Adjust inventory with reason tracking
   */
  static async adjustInventory(adjustmentData: InventoryAdjustmentRequest, adjustedBy: string): Promise<InventoryWithProduct> {
    try {
      return await prisma.$transaction(async (tx) => {
        // Get current inventory
        const currentInventory = await tx.inventory.findUnique({
          where: { productId: adjustmentData.productId },
          include: { product: true },
        });

        if (!currentInventory) {
          throw new Error('Inventory not found for product');
        }

        const quantityBefore = currentInventory.quantity;
        const quantityAfter = quantityBefore + adjustmentData.quantityChange;

        if (quantityAfter < 0) {
          throw new Error('Insufficient inventory for adjustment');
        }

        // Update inventory
        const updatedInventory = await tx.inventory.update({
          where: { productId: adjustmentData.productId },
          data: {
            quantity: quantityAfter,
            lastRestocked: adjustmentData.quantityChange > 0 ? new Date() : undefined,
            updatedAt: new Date(),
            updatedBy: adjustedBy,
          },
          include: {
            product: true,
          },
        });

        // Log the adjustment (you might want to create a separate table for this)
        logger.info('Inventory adjustment:', {
          productId: adjustmentData.productId,
          quantityBefore,
          quantityAfter,
          quantityChange: adjustmentData.quantityChange,
          reason: adjustmentData.reason,
          notes: adjustmentData.notes,
          adjustedBy,
        });

        return updatedInventory;
      });
    } catch (error) {
      logger.error('Error adjusting inventory:', error);
      throw error;
    }
  }

  /**
   * Reserve inventory for order
   */
  /**
   * Reserve inventory for order
   */
  static async reserveInventory(reservationData: InventoryReservationRequest, tx?: Prisma.TransactionClient): Promise<void> {
    try {
      const execute = async (client: Prisma.TransactionClient) => {
        // Atomic update with condition to prevent race conditions
        const updatedCount = await client.$executeRaw(
          Prisma.sql`UPDATE "inventory" 
                     SET "reserved_quantity" = "reserved_quantity" + ${reservationData.quantity}, 
                         "updated_at" = NOW() 
                     WHERE "product_id" = ${reservationData.productId} 
                       AND ("quantity" - "reserved_quantity") >= ${reservationData.quantity}`
        );

        if (Number(updatedCount) === 0) {
          throw new Error('Insufficient inventory available for reservation');
        }

        const expirationTime = reservationData.expiresAt || new Date(Date.now() + businessConfig.reservation.expiryMinutes * 60 * 1000);
        await client.inventoryReservation.create({
          data: {
            reservationId: reservationData.reservationId,
            productId: reservationData.productId,
            quantity: reservationData.quantity,
            expiresAt: expirationTime,
          },
        });
      };

      if (tx) {
        await execute(tx);
      } else {
        await prisma.$transaction(execute);
      }

      logger.info(`Inventory reserved: ${reservationData.quantity} units of product ${reservationData.productId}`);
    } catch (error) {
      logger.error('Error reserving inventory:', error);
      throw error;
    }
  }

  /**
   * Release inventory reservation
   */
  static async releaseReservation(reservationId: string, tx?: Prisma.TransactionClient): Promise<void> {
    try {
      const execute = async (client: Prisma.TransactionClient) => {
        const reservation = await client.inventoryReservation.findUnique({
          where: { reservationId },
        });
        if (!reservation) {
          logger.warn(`Reservation not found: ${reservationId}`);
          return;
        }
        await client.inventory.update({
          where: { productId: reservation.productId },
          data: {
            reservedQuantity: { decrement: reservation.quantity },
            updatedAt: new Date(),
          },
        });
        await client.inventoryReservation.delete({
          where: { id: reservation.id },
        });
      };

      if (tx) {
        await execute(tx);
      } else {
        await prisma.$transaction(execute);
      }

      logger.info(`Inventory reservation released: ${reservationId}`);
    } catch (error) {
      logger.error('Error releasing inventory reservation:', error);
      throw error;
    }
  }

  /**
   * Confirm inventory reservation (convert to actual sale)
   */
  static async confirmReservation(reservationId: string, tx?: Prisma.TransactionClient): Promise<void> {
    try {
      const execute = async (client: Prisma.TransactionClient) => {
        const reservation = await client.inventoryReservation.findUnique({
          where: { reservationId },
        });
        if (!reservation) {
          throw new Error('Reservation not found or expired');
        }
        await client.inventory.update({
          where: { productId: reservation.productId },
          data: {
            quantity: { decrement: reservation.quantity },
            reservedQuantity: { decrement: reservation.quantity },
            updatedAt: new Date(),
          },
        });
        await client.inventoryReservation.delete({
          where: { id: reservation.id },
        });
      };

      if (tx) {
        await execute(tx);
      } else {
        await prisma.$transaction(execute);
      }

      logger.info(`Inventory reservation confirmed: ${reservationId}`);
    } catch (error) {
      logger.error('Error confirming inventory reservation:', error);
      throw error;
    }
  }

  /**
   * Get inventory list with filtering and pagination
   */
  static async getInventoryList(query: InventoryListQuery): Promise<InventoryListResponse> {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        lowStock,
        outOfStock,
        sortBy = 'updatedAt',
        sortOrder = 'desc',
      } = query;

      // Parse page and limit to integers
      const pageNum = typeof page === 'string' ? parseInt(page, 10) : page;
      const limitNum = typeof limit === 'string' ? parseInt(limit, 10) : limit;
      const skip = (pageNum - 1) * limitNum;

      // Build logic to query Inventory directly where possible, or Product with Inventory relation
      // Since we primarily want products with inventory (or even without, if they are active products),
      // we'll query Product but use inventory relation for filtering.

      const where: any = {
        deletedAt: null,
        isActive: true,
        // Only include products that have an inventory record, or if we want all active products even without inventory
        // (Original code seemed to imply showing products even if inventory is null, but filtering them out later??
        // "const filteredProducts = allProducts.filter(p => p.inventory && !p.inventory.deletedAt);")
        // So we should only include products with non-deleted inventory.
        inventory: {
          is: {
            deletedAt: null,
          }
        }
      };

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (lowStock) {
        // "Low stock" means quantity <= threshold OR no inventory record (?)
        // But we are filtering FOR inventory existing above.
        // If the original intention was to show products without inventory as "active but 0 stock", we might need to adjust.
        // However, based on "filteredProducts = allProducts.filter(p => p.inventory ...)" it seems strictly inventory must exist.
        // So we will stick to that for now to match original behavior, but optimized.

        where.AND = [
          ...(where.AND || []),
          {
            inventory: {
              is: {
                quantity: { lte: 10 }
              }
            }
          }
        ];
      }

      if (outOfStock) {
        where.AND = [
          ...(where.AND || []),
          {
            inventory: {
              is: {
                quantity: { lte: 0 }
              }
            }
          }
        ];
      }

      // Build order by clause
      let orderBy: any = {};

      // Default to updatedAt desc if not specified
      const orderDirection = sortOrder || 'desc';

      switch (sortBy) {
        case 'productName':
          orderBy = { name: orderDirection };
          break;
        case 'quantity':
          orderBy = { inventory: { quantity: orderDirection } };
          break;
        case 'reservedQuantity':
          orderBy = { inventory: { reservedQuantity: orderDirection } };
          break;
        case 'lastRestocked':
          orderBy = { inventory: { lastRestocked: orderDirection } };
          break;
        case 'updatedAt':
          // Prioritize inventory update time, fallback to product update?
          // Or just inventory update time.
          orderBy = { inventory: { updatedAt: orderDirection } };
          break;
        default:
          orderBy = { inventory: { updatedAt: orderDirection } };
      }

      // Count total matching items for pagination
      const total = await prisma.product.count({
        where,
      });

      // Fetch paginated data
      const products = await prisma.product.findMany({
        where,
        include: {
          inventory: true,
        },
        orderBy,
        skip,
        take: limitNum,
      });

      // Map to InventoryWithProduct structure
      const inventory = products.map(p => {
        const inv = p.inventory!; // Safe because we filtered for inventory isNot: null
        return {
          id: inv.id,
          productId: p.id,
          quantity: inv.quantity,
          reservedQuantity: inv.reservedQuantity,
          lowStockThreshold: inv.lowStockThreshold,
          lastRestocked: inv.lastRestocked,
          createdAt: inv.createdAt,
          updatedAt: inv.updatedAt,
          product: p,
          createdBy: inv.createdBy,
          updatedBy: inv.updatedBy,
          deletedAt: inv.deletedAt,
          weight: (inv as { weight?: unknown }).weight ?? null,
          unit: (inv as { unit?: unknown }).unit ?? null,
        } as InventoryWithProduct;
      });

      // Summary counts
      const [lowStockCount, outOfStockCount] = await Promise.all([
        prisma.product.count({
          where: {
            deletedAt: null,
            isActive: true,
            inventory: {
              is: {
                deletedAt: null,
                quantity: { lte: 10 }
              }
            }
          }
        }),
        prisma.product.count({
          where: {
            deletedAt: null,
            isActive: true,
            inventory: {
              is: {
                deletedAt: null,
                quantity: { lte: 0 }
              }
            }
          }
        })
      ]);

      return {
        inventory,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
        summary: {
          totalProducts: total, // specific to this filter or overall? responding with filtered total
          lowStockProducts: lowStockCount,
          outOfStockProducts: outOfStockCount,
          totalValue: 0,
        },
      };
    } catch (error) {
      logger.error('Error getting inventory list:', error);
      throw error;
    }
  }

  /**
   * Get low stock products
   */
  static async getLowStockProducts(): Promise<InventoryWithProduct[]> {
    try {
      const inventory = await prisma.inventory.findMany({
        where: {
          quantity: {
            lte: prisma.inventory.fields.lowStockThreshold,
          },
        },
        include: {
          product: true,
        },
        orderBy: { quantity: 'asc' },
      });

      return inventory;
    } catch (error) {
      logger.error('Error getting low stock products:', error);
      throw error;
    }
  }

  /**
   * Check product availability
   */
  static async checkAvailability(productId: string, requestedQuantity: number): Promise<{
    available: boolean;
    availableQuantity: number;
    reservedQuantity: number;
    totalQuantity: number;
  }> {
    try {
      const dbInventory = await prisma.inventory.findUnique({
        where: { productId },
      });

      if (!dbInventory) {
        throw new Error('Product inventory not found');
      }

      const quantity = dbInventory.quantity;
      const reservedQuantity = dbInventory.reservedQuantity;
      const availableQuantity = quantity - reservedQuantity;

      return {
        available: availableQuantity >= requestedQuantity,
        availableQuantity,
        reservedQuantity,
        totalQuantity: quantity,
      };
    } catch (error) {
      logger.error('Error checking availability:', error);
      throw error;
    }
  }

  /**
   * Bulk update inventory
   */
  static async bulkUpdateInventory(updates: Array<{
    productId: string;
    quantity?: number;
    lowStockThreshold?: number;
  }>): Promise<void> {
    try {
      await prisma.$transaction(async (tx) => {
        for (const update of updates) {
          await tx.inventory.update({
            where: { productId: update.productId },
            data: {
              quantity: update.quantity,
              lowStockThreshold: update.lowStockThreshold,
              lastRestocked: update.quantity !== undefined ? new Date() : undefined,
              updatedAt: new Date(),
            },
          });

          // Clear cache for each product
          await this.clearInventoryCache(update.productId);
        }
      });

      logger.info(`Bulk inventory update completed for ${updates.length} products`);
    } catch (error) {
      logger.error('Error in bulk inventory update:', error);
      throw error;
    }
  }

  /**
   * Clear inventory cache (no-op when not using Redis)
   */
  private static async clearInventoryCache(_productId: string): Promise<void> {
    // Reserved for future in-memory cache if needed
  }

  /**
   * Clean up expired reservations (run as scheduled job)
   */
  static async cleanupExpiredReservations(): Promise<void> {
    try {
      const expired = await prisma.inventoryReservation.findMany({
        where: { expiresAt: { lt: new Date() } },
      });
      for (const row of expired) {
        await this.releaseReservation(row.reservationId).catch((e) =>
          logger.warn(`Cleanup: failed to release ${row.reservationId}:`, e)
        );
      }
      logger.info('Expired reservations cleanup completed');
    } catch (error) {
      logger.error('Error cleaning up expired reservations:', error);
    }
  }

  /**
   * List inventory (alias for getInventoryList)
   */
  static async listInventory(query: any): Promise<InventoryListResponse> {
    return this.getInventoryList(query);
  }

  /**
   * Add inventory item
   */
  static async addInventory(data: { productId: string; quantity: number; lowStockThreshold?: number; weight?: number; unit?: string; createdBy?: string }): Promise<InventoryWithProduct> {
    try {
      // Check if inventory already exists
      const existing = await prisma.inventory.findUnique({
        where: { productId: data.productId },
      });

      if (existing) {
        throw new Error('Inventory for this product already exists. Use update instead.');
      }

      const inventory = await prisma.inventory.create({
        data: {
          productId: data.productId,
          quantity: data.quantity,
          reservedQuantity: 0,
          lowStockThreshold: data.lowStockThreshold || 10,
          weight: data.weight != null ? data.weight : undefined,
          unit: data.unit ?? undefined,
          lastRestocked: new Date(),
          createdBy: data.createdBy || 'system',
          updatedBy: data.createdBy || 'system',
        },
        include: {
          product: true,
        },
      });

      logger.info(`Inventory created for product: ${data.productId}`);
      return inventory;
    } catch (error) {
      logger.error('Error adding inventory:', error);
      throw error;
    }
  }

  /**
   * Delete inventory (soft delete)
   */
  static async deleteInventory(productId: string): Promise<void> {
    try {
      await prisma.inventory.update({
        where: { productId },
        data: {
          deletedAt: new Date(),
          updatedAt: new Date(),
        },
      });

      await this.clearInventoryCache(productId);
      logger.info(`Inventory deleted for product: ${productId}`);
    } catch (error) {
      logger.error('Error deleting inventory:', error);
      throw error;
    }
  }
}