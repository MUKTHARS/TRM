import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import { PricingService } from './pricing.service';
import { UserService } from './user.service';
import {
  SellOrderStatus,
  MetalType,
  PaymentStatus,
  KYCStatus,
  PaymentMethod,
} from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { encrypt } from '@/utils/encryption';
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(amount);
};
export enum ShippingMethod {
  ROYAL_MAIL_SPECIAL = 'ROYAL_MAIL_SPECIAL',
  SECURE_POSTAL = 'SECURE_POSTAL',
  IN_PERSON = 'IN_PERSON',
  SECURE_COLLECTION = 'SECURE_COLLECTION',
  OTHER = 'OTHER'
}
export interface CreateComplexSellOrderRequest {
  userId: string;
  contactInfo: {
    fullName: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  } | null;
  items: Array<{
    metalType: string;
    form: string;
    condition: string;
    weight: number;
    purity: string;
    estimatedValue: number;
    description?: string;
  }>;
  shippingMethod: string;
  courierKitRequested: boolean;
  paymentMethod: string;
  notes?: string;
  collectionAddress?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  collectionTime?: string;
  // Add bank transfer fields
  accountHolderName?: string;
  accountNumber?: string;
  sortCode?: string;
  bankName?: string;
  paymentReference?: string;
  paymentDetailsEncrypted?: boolean;
}


// export interface CreateComplexSellOrderRequest {
//   userId: string;
//   contactInfo: {
//     fullName: string;
//     email: string;
//     phone: string;
//   };
//   shippingAddress: {
//     address: string;
//     city: string;
//     state: string;
//     zipCode: string;
//     country: string;
//   } | null;
//   items: Array<{
//     metalType: string;
//     form: string;
//     condition: string;
//     weight: number;
//     purity: string;
//     estimatedValue: number;
//     description?: string;
//   }>;
//   shippingMethod: string; // Updated to accept string from frontend
//   courierKitRequested: boolean;
//   paymentMethod: string;
//   notes?: string;
//   collectionAddress?: {
//     address: string;
//     city: string;
//     state: string;
//     zipCode: string;
//     country: string;
//   };
//   collectionTime?: string;
// }

export interface CreateSellOrderRequest {
  userId: string;
  metalType: MetalType;
  items: Array<{
    description: string;
    weight: number;
    estimatedPurity?: string;
    images?: string[];
    notes?: string;
  }>;
  shippingAddressId: string;
  notes?: string;
}

export interface UpdateSellOrderRequest {
  status?: SellOrderStatus;
  actualPurity?: string;
  finalPrice?: number;
  trackingNumber?: string;
  shippingMethod?: string;
  assayResult?: any;
  notes?: string;
}

// Update your SellOrderWithDetails interface to include shipping fields:
export interface SellOrderWithDetails {
  id: string;
  userId: string;
  orderNumber: string;
  status: SellOrderStatus;
  metalType: MetalType;
  totalWeight: number;
  weightUnit: string;
  estimatedPurity: string | null;
  actualPurity: string | null;
  spotPriceAtQuote: number;
  quotedPrice: number;
  finalPrice: number | null;
  priceDifference: number | null;

  // New shipping fields
  shippingMethod: string | null;
  courierKitRequested: boolean;
  collectionTime: string | null;
  collectionNotes: string | null;

  // Bank transfer fields
  accountHolderName: string | null;
  accountNumber: string | null;
  sortCode: string | null;
  bankName: string | null;
  paymentReference: string | null;
  paymentDetailsEncrypted: boolean;

  shippingAddress: {
    id: string;
    addressLine1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phoneNumber: string;
  } | null;

  collectionAddress: {
    id: string;
    addressLine1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phoneNumber: string;
  } | null;

  // Existing fields
  trackingNumber: string | null;
  shippedAt: Date | null;
  receivedAt: Date | null;
  assayResult: any;
  assayedBy: string | null;
  assayedAt: Date | null;
  images: string[];
  paymentMethod: string | null;
  paymentStatus: PaymentStatus;
  paymentAmount: number | null;
  paidAt: Date | null;
  notes: string | null;
  items: Array<{
    id: string;
    description: string;
    weight: number;
    estimatedPurity: string | null;
    actualPurity: string | null;
    images: string[];
    notes: string | null;
  }>;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export class SellOrderService {
  /**
   * Generate unique sell order number
   */
  private static async generateOrderNumber(): Promise<string> {
    const prefix = 'SO';
    const year = new Date().getFullYear();
    const count = await prisma.sellOrder.count({
      where: {
        orderNumber: {
          startsWith: `${prefix}-${year}-`,
        },
      },
    });
    const sequence = String(count + 1).padStart(6, '0');
    return `${prefix}-${year}-${sequence}`;
  }

  /**
   * Create a new sell order
   */
  static async createSellOrder(
    orderData: CreateSellOrderRequest,
    actorId: string,
  ): Promise<SellOrderWithDetails> {
    try {
      return await prisma.$transaction(async (tx) => {
        // Verify user exists and can sell
        const user = await tx.user.findUnique({
          where: { id: orderData.userId },
          include: { role: true },
        });

        if (!user) {
          throw new Error('User not found');
        }

        // KYC verification is only required for customers
        if (user.role && UserService.isKYCRequired(user.role.name)) {
          if (user.kycStatus !== KYCStatus.VERIFIED) {
            throw new Error('KYC verification required. Please complete your KYC verification to sell metals.');
          }
        }

        // Verify shipping address exists
        const shippingAddress = await tx.address.findUnique({
          where: { id: orderData.shippingAddressId },
        });

        if (!shippingAddress) {
          throw new Error('Invalid shipping address');
        }

        // Calculate total weight
        const totalWeight = orderData.items.reduce((sum, item) => sum + item.weight, 0);

        // Get current spot price for the metal type
        const spotPrice = await PricingService.getLatestPrice(orderData.metalType);
        if (!spotPrice) {
          throw new Error(`Current price not available for ${orderData.metalType}`);
        }

        // Calculate quoted price (spot price * weight, assuming 100% purity for quote)
        // In production, you'd apply purity discounts
        const quotedPrice = Number(spotPrice.currentPrice) * totalWeight;

        // Generate order number
        const orderNumber = await this.generateOrderNumber();

        // Create sell order
        const sellOrder = await tx.sellOrder.create({
          data: {
            userId: orderData.userId,
            orderNumber,
            status: SellOrderStatus.PENDING,
            metalType: orderData.metalType,
            totalWeight,
            weightUnit: 'oz', // Default to ounces
            estimatedPurity: orderData.items[0]?.estimatedPurity || null,
            spotPriceAtQuote: Number(spotPrice.currentPrice),
            quotedPrice,
            notes: orderData.notes,
            createdBy: actorId,
          },
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        });

        // Create sell order items
        const items = [];
        for (const itemData of orderData.items) {
          const item = await tx.sellOrderItem.create({
            data: {
              sellOrderId: sellOrder.id,
              description: itemData.description,
              weight: itemData.weight,
              estimatedPurity: itemData.estimatedPurity || null,
              images: itemData.images || [],
              notes: itemData.notes || null,
            },
          });
          items.push(item);
        }

        // Fetch complete order
        const completeOrder = await tx.sellOrder.findUnique({
          where: { id: sellOrder.id },
          include: {
            items: true,
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        });

        if (!completeOrder) {
          throw new Error('Failed to create sell order');
        }

        logger.info(`Sell order created: ${orderNumber} for user: ${orderData.userId}`);

        return this.formatSellOrder(completeOrder);
      });
    } catch (error) {
      logger.error('Error creating sell order:', error);
      throw error;
    }
  }

  /**
   * Create mixed sell orders with address handling
   */
  static async createComplexSellOrder(
    requestData: CreateComplexSellOrderRequest,
    actorId: string
  ): Promise<SellOrderWithDetails[]> {
    return await prisma.$transaction(async (tx) => {
      // 1. DON'T create addresses in a separate table - just store them in sell_orders directly
      // Remove the address creation logic since we have unique constraints

      // 2. Group items by MetalType
      const itemsByMetal = requestData.items.reduce((acc: Record<MetalType, typeof requestData.items>, item) => {
        let metalType: MetalType = MetalType.OTHER;
        const typeStr = item.metalType.toUpperCase();

        if (typeStr.includes('GOLD')) metalType = MetalType.GOLD;
        else if (typeStr.includes('SILVER')) metalType = MetalType.SILVER;
        else if (typeStr.includes('PLATINUM')) metalType = MetalType.PLATINUM;
        else if (typeStr.includes('PALLADIUM')) metalType = MetalType.PALLADIUM;

        if (!acc[metalType]) {
          acc[metalType] = [];
        }
        acc[metalType].push(item);
        return acc;
      }, {} as Record<MetalType, typeof requestData.items>);

      const createdOrders: SellOrderWithDetails[] = [];

      // 3. Create an Order for each Metal Type
      for (const [metalType, items] of Object.entries(itemsByMetal)) {
        const mType = metalType as MetalType;
        const itemsArray = items as Array<{
          metalType: string;
          form: string;
          condition: string;
          weight: number;
          purity: string;
          estimatedValue: number;
          description?: string;
        }>;

        const totalWeight = itemsArray.reduce((sum: number, i) => sum + i.weight, 0);

        const spotPriceData = await PricingService.getLatestPrice(mType);
        const spotPrice = Number(spotPriceData?.currentPrice || 0);
        const quotedPrice = spotPrice * totalWeight;

        const orderNumber = await this.generateOrderNumber();

        // Build comprehensive notes including shipping address
        const notesArray = [
          requestData.notes || '',
          `Contact: ${requestData.contactInfo.fullName} | ${requestData.contactInfo.phone}`,
          `Payment Method: ${requestData.paymentMethod}`,
          `Shipping Method: ${requestData.shippingMethod}`,
          requestData.courierKitRequested ? '[Courier Kit Requested]' : '',
          requestData.collectionTime ? `Collection Time Preference: ${requestData.collectionTime}` : '',
          `Submitted via: Multi-Step Sell Form`,
          // Include shipping address in notes if available
          ...(requestData.shippingAddress ? [
            `Shipping Address: ${requestData.shippingAddress.address}, ${requestData.shippingAddress.city}, ${requestData.shippingAddress.zipCode}, ${requestData.shippingAddress.country}`
          ] : []),
          // Include collection address if available
          ...(requestData.collectionAddress ? [
            `Collection Address: ${requestData.collectionAddress.address}, ${requestData.collectionAddress.city}, ${requestData.collectionAddress.zipCode}, ${requestData.collectionAddress.country}`
          ] : [])
        ].filter(Boolean);

        // Map payment method string to PaymentMethod enum
        let paymentMethodEnum: PaymentMethod;
        try {
          paymentMethodEnum = this.mapPaymentMethod(requestData.paymentMethod);
        } catch (error) {
          paymentMethodEnum = PaymentMethod.BANK_TRANSFER; // Default fallback
        }

        // Create Sell Order WITHOUT shipping_address_id and collection_address_id
        // Since they have unique constraints, we can't link them
        const sellOrder = await tx.sellOrder.create({
          data: {
            userId: requestData.userId,
            orderNumber,
            status: SellOrderStatus.PENDING,
            metalType: mType,
            totalWeight,
            weightUnit: 'g',
            estimatedPurity: itemsArray[0]?.purity || null,
            spotPriceAtQuote: spotPrice,
            quotedPrice,
            notes: notesArray.join('\n'),
            createdBy: actorId,
            // Shipping fields
            shippingMethod: requestData.shippingMethod,
            courierKitRequested: requestData.courierKitRequested,
            collectionTime: requestData.collectionTime || null,
            // Payment method - use the mapped enum
            paymentMethod: paymentMethodEnum,
            paymentStatus: PaymentStatus.PENDING,
            // Bank transfer fields
            // FIX-07: Encrypt bank details before storing
            accountHolderName: requestData.accountHolderName || null,
            accountNumber: requestData.accountNumber
              ? (() => { try { return encrypt(requestData.accountNumber); } catch { return requestData.accountNumber; } })()
              : null,
            sortCode: requestData.sortCode
              ? (() => { try { return encrypt(requestData.sortCode); } catch { return requestData.sortCode; } })()
              : null,
            bankName: requestData.bankName || null,
            paymentReference: requestData.paymentReference || null,
            paymentDetailsEncrypted: !!process.env.ENCRYPTION_KEY,
            // DO NOT include shippingAddress or collectionAddress connections
            // because of the unique constraint
          }
        });

        // Create Items
        for (const item of itemsArray) {
          await tx.sellOrderItem.create({
            data: {
              sellOrderId: sellOrder.id,
              description: item.description || `${item.metalType} ${item.form} - ${item.condition}`,
              weight: item.weight,
              estimatedPurity: item.purity,
              notes: `Estimated Value: $${item.estimatedValue.toFixed(2)} | Weight: ${item.weight}g`
            }
          });
        }

        // Fetch complete order with relations (excluding addresses)
        const completeOrder = await tx.sellOrder.findUnique({
          where: { id: sellOrder.id },
          include: {
            items: true,
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
            // Don't include shippingAddress or collectionAddress
          },
        });

        if (completeOrder) {
          createdOrders.push(this.formatSellOrder(completeOrder));
        }

        // Log the order creation
        logger.info(`Sell order created`, {
          orderNumber: orderNumber,
          userId: requestData.userId,
          shippingMethod: requestData.shippingMethod,
          courierKitRequested: requestData.courierKitRequested,
          metalType: mType,
          totalWeight: totalWeight,
          estimatedValue: quotedPrice,
          paymentMethod: requestData.paymentMethod,
          hasBankDetails: !!requestData.accountHolderName,
          bankName: requestData.bankName || 'N/A'
        });
      }

      return createdOrders;
    });
  }

  // Update the formatSellOrder method to include shipping details:


  /**
   * Get sell order by ID
   */
  static async getSellOrderById(orderId: string, userId?: string): Promise<SellOrderWithDetails | null> {
    try {
      const where: any = { id: orderId, deletedAt: null };

      // If userId provided, ensure user owns the order (unless admin)
      if (userId) {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          include: { role: true },
        });

        // Only customers need ownership check
        if (user?.role?.name === 'CUSTOMER') {
          where.userId = userId;
        }
      }

      const order = await prisma.sellOrder.findFirst({
        where,
        include: {
          items: true,
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      return order ? this.formatSellOrder(order) : null;
    } catch (error) {
      logger.error('Error getting sell order:', error);
      throw error;
    }
  }

  /**
   * List sell orders with filters
   */
  static async listSellOrders(filters: {
    userId?: string;
    status?: SellOrderStatus;
    metalType?: MetalType;
    page?: number;
    limit?: number;
  }) {
    try {
      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const skip = (page - 1) * limit;

      const where: any = { deletedAt: null };

      if (filters.userId) {
        where.userId = filters.userId;
      }

      if (filters.status) {
        where.status = filters.status;
      }

      if (filters.metalType) {
        where.metalType = filters.metalType;
      }

      const [orders, total] = await Promise.all([
        prisma.sellOrder.findMany({
          where,
          include: {
            items: true,
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.sellOrder.count({ where }),
      ]);

      return {
        orders: orders.map(order => this.formatSellOrder(order)),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error listing sell orders:', error);
      throw error;
    }
  }

  /**
   * Update sell order
   */
  static async updateSellOrder(
    orderId: string,
    updateData: UpdateSellOrderRequest,
    actorId: string,
  ): Promise<SellOrderWithDetails> {
    try {
      const order = await prisma.sellOrder.findUnique({
        where: { id: orderId },
      });

      if (!order) {
        throw new Error('Sell order not found');
      }

      // Calculate price difference if final price is updated
      const priceDifference = updateData.finalPrice !== undefined
        ? Number(updateData.finalPrice) - Number(order.quotedPrice)
        : undefined;

      const updatedOrder = await prisma.sellOrder.update({
        where: { id: orderId },
        data: {
          ...updateData,
          priceDifference: priceDifference !== undefined ? priceDifference : order.priceDifference,
          updatedBy: actorId,
        },
        include: {
          items: true,
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      logger.info(`Sell order updated: ${order.orderNumber} by ${actorId}`);

      return this.formatSellOrder(updatedOrder);
    } catch (error) {
      logger.error('Error updating sell order:', error);
      throw error;
    }
  }

  /**
   * Format sell order for response
   */
  /**
   * Map string payment method to PaymentMethod enum
   */
  private static mapPaymentMethod(paymentMethod: string): PaymentMethod {
    const methodUpper = paymentMethod.toUpperCase();

    if (Object.values(PaymentMethod).includes(methodUpper as PaymentMethod)) {
      return methodUpper as PaymentMethod;
    }

    // Default to BANK_TRANSFER if not recognized
    return PaymentMethod.BANK_TRANSFER;
  }

  /**
   * Format sell order for response
   */

  /**
   * Cancel a sell order — only allowed when PENDING, QUOTE_ACCEPTED, or SHIPPED
   */
  static async cancelSellOrder(orderId: string, userId: string, isAdmin: boolean): Promise<SellOrderWithDetails> {
    const CANCELLABLE = ['PENDING', 'QUOTE_ACCEPTED', 'SHIPPED'];

    const order = await prisma.sellOrder.findFirst({
      where: { id: orderId, deletedAt: null },
    });

    if (!order) throw new Error('Sell order not found');

    if (!isAdmin && order.userId !== userId) {
      throw new Error('You do not have permission to cancel this order');
    }

    if (!CANCELLABLE.includes(order.status)) {
      throw new Error(`Cannot cancel an order with status "${order.status}". Only orders that are PENDING, QUOTE_ACCEPTED, or SHIPPED can be cancelled.`);
    }

    const updated = await prisma.sellOrder.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' as any, updatedBy: userId },
      include: {
        items: true,
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    });

    logger.info(`Sell order cancelled: ${order.orderNumber} by ${userId}`);
    return this.formatSellOrder(updated);
  }

  private static formatSellOrder(order: any): SellOrderWithDetails {
    return {
      id: order.id,
      userId: order.userId,
      orderNumber: order.orderNumber,
      status: order.status,
      metalType: order.metalType,
      totalWeight: Number(order.totalWeight),
      weightUnit: order.weightUnit,
      estimatedPurity: order.estimatedPurity,
      actualPurity: order.actualPurity,
      spotPriceAtQuote: Number(order.spotPriceAtQuote),
      quotedPrice: Number(order.quotedPrice),
      finalPrice: order.finalPrice ? Number(order.finalPrice) : null,
      priceDifference: order.priceDifference ? Number(order.priceDifference) : null,

      // New shipping fields
      shippingMethod: order.shippingMethod,
      courierKitRequested: order.courierKitRequested,
      collectionTime: order.collectionTime,
      collectionNotes: order.collectionNotes,

      // Bank transfer fields
      accountHolderName: order.accountHolderName,
      accountNumber: order.accountNumber,
      sortCode: order.sortCode,
      bankName: order.bankName,
      paymentReference: order.paymentReference,
      paymentDetailsEncrypted: order.paymentDetailsEncrypted,

      shippingAddress: order.shippingAddress ? {
        id: order.shippingAddress.id,
        addressLine1: order.shippingAddress.addressLine1,
        city: order.shippingAddress.city,
        state: order.shippingAddress.state,
        postalCode: order.shippingAddress.postalCode,
        country: order.shippingAddress.country,
        phoneNumber: order.shippingAddress.phoneNumber
      } : null,

      collectionAddress: order.collectionAddress ? {
        id: order.collectionAddress.id,
        addressLine1: order.collectionAddress.addressLine1,
        city: order.collectionAddress.city,
        state: order.collectionAddress.state,
        postalCode: order.collectionAddress.postalCode,
        country: order.collectionAddress.country,
        phoneNumber: order.collectionAddress.phoneNumber
      } : null,

      // Existing fields
      trackingNumber: order.trackingNumber,
      shippedAt: order.shippedAt,
      receivedAt: order.receivedAt,
      assayResult: order.assayResult,
      assayedBy: order.assayedBy,
      assayedAt: order.assayedAt,
      images: order.images,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      paymentAmount: order.paymentAmount ? Number(order.paymentAmount) : null,
      paidAt: order.paidAt,
      notes: order.notes,
      items: order.items.map((item: any) => ({
        id: item.id,
        description: item.description,
        weight: Number(item.weight),
        estimatedPurity: item.estimatedPurity,
        actualPurity: item.actualPurity,
        images: item.images,
        notes: item.notes,
      })),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      user: order.user,
    };
  }

  // private static formatSellOrder(order: any): SellOrderWithDetails {
  //   return {
  //     id: order.id,
  //     userId: order.userId,
  //     orderNumber: order.orderNumber,
  //     status: order.status,
  //     metalType: order.metalType,
  //     totalWeight: Number(order.totalWeight),
  //     weightUnit: order.weightUnit,
  //     estimatedPurity: order.estimatedPurity,
  //     actualPurity: order.actualPurity,
  //     spotPriceAtQuote: Number(order.spotPriceAtQuote),
  //     quotedPrice: Number(order.quotedPrice),
  //     finalPrice: order.finalPrice ? Number(order.finalPrice) : null,
  //     priceDifference: order.priceDifference ? Number(order.priceDifference) : null,

  //     // New shipping fields
  //     shippingMethod: order.shippingMethod,
  //     courierKitRequested: order.courierKitRequested,
  //     collectionTime: order.collectionTime,
  //     collectionNotes: order.collectionNotes,

  //     // Bank transfer fields
  //     accountHolderName: order.accountHolderName,
  //     accountNumber: order.accountNumber,
  //     sortCode: order.sortCode,
  //     bankName: order.bankName,
  //     paymentReference: order.paymentReference,
  //     paymentDetailsEncrypted: order.paymentDetailsEncrypted,

  //     shippingAddress: order.shippingAddress ? {
  //       id: order.shippingAddress.id,
  //       addressLine1: order.shippingAddress.addressLine1,
  //       city: order.shippingAddress.city,
  //       state: order.shippingAddress.state,
  //       postalCode: order.shippingAddress.postalCode,
  //       country: order.shippingAddress.country,
  //       phoneNumber: order.shippingAddress.phoneNumber
  //     } : null,

  //     collectionAddress: order.collectionAddress ? {
  //       id: order.collectionAddress.id,
  //       addressLine1: order.collectionAddress.addressLine1,
  //       city: order.collectionAddress.city,
  //       state: order.collectionAddress.state,
  //       postalCode: order.collectionAddress.postalCode,
  //       country: order.collectionAddress.country,
  //       phoneNumber: order.collectionAddress.phoneNumber
  //     } : null,

  //     // Existing fields
  //     trackingNumber: order.trackingNumber,
  //     shippedAt: order.shippedAt,
  //     receivedAt: order.receivedAt,
  //     assayResult: order.assayResult,
  //     assayedBy: order.assayedBy,
  //     assayedAt: order.assayedAt,
  //     images: order.images,
  //     paymentMethod: order.paymentMethod,
  //     paymentStatus: order.paymentStatus,
  //     paymentAmount: order.paymentAmount ? Number(order.paymentAmount) : null,
  //     paidAt: order.paidAt,
  //     notes: order.notes,
  //     items: order.items.map((item: any) => ({
  //       id: item.id,
  //       description: item.description,
  //       weight: Number(item.weight),
  //       estimatedPurity: item.estimatedPurity,
  //       actualPurity: item.actualPurity,
  //       images: item.images,
  //       notes: item.notes,
  //     })),
  //     createdAt: order.createdAt,
  //     updatedAt: order.updatedAt,
  //     user: order.user,
  //   };
  // }
}

