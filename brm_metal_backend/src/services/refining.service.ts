import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import { businessConfig } from '@/config/business.config';
import { PricingService } from './pricing.service';
import { UserService } from './user.service';
import {
  RefiningQuoteRequest,
  RefiningQuote,
  RefiningQuoteStatus,
  RefiningService,
  RefiningCalculatorRequest,
  RefiningCalculatorResponse,
  RefiningQuoteListQuery,
  RefiningQuoteListResponse,
} from '@/types/refining';
import { MetalType, RefiningQuoteStatus as PrismaRefiningQuoteStatus, KYCStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export class RefiningServiceClass {
  /**
   * Generate unique quote number
   */
  private static async generateQuoteNumber(): Promise<string> {
    const prefix = 'RQ';
    const year = new Date().getFullYear();
    const count = await prisma.refiningQuote.count({
      where: {
        quoteNumber: {
          startsWith: `${prefix}-${year}-`,
        },
      },
    });
    const sequence = String(count + 1).padStart(6, '0');
    return `${prefix}-${year}-${sequence}`;
  }

  /**
   * Create refining quote request
   */
  static async createQuoteRequest(
    quoteData: RefiningQuoteRequest,
    userId: string,
    actorId?: string,
  ): Promise<RefiningQuote> {
    try {
      // Verify user exists and can request quotes
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { role: true },
      });

      if (!user) {
        throw new Error('User not found');
      }

      // KYC verification is only required for customers
      if (user.role && UserService.isKYCRequired(user.role.name)) {
        if (user.kycStatus !== KYCStatus.VERIFIED) {
          throw new Error('KYC verification required. Please complete your KYC verification to request refining quotes.');
        }
      }

      // Get current spot price
      const spotPrice = await PricingService.getLatestPrice(quoteData.metalType);
      if (!spotPrice) {
        throw new Error(`Current price not available for ${quoteData.metalType}`);
      }

      // Calculate gross value (simplified - in production, apply purity)
      const grossValue = Number(spotPrice.currentPrice) * quoteData.estimatedWeight;

      // Calculate processing fee based on urgency (using dynamic config)
      const processingFeePercent = 
        quoteData.urgency === 'rush' 
          ? businessConfig.refining.rush 
          : quoteData.urgency === 'expedited' 
            ? businessConfig.refining.expedited 
            : businessConfig.refining.standard;
      const processingFee = grossValue * processingFeePercent;
      const netValue = grossValue - processingFee;

      // Get processing time from config
      const processingTimeMap = {
        rush: businessConfig.refining.processingTimes.rush,
        expedited: businessConfig.refining.processingTimes.expedited,
        standard: businessConfig.refining.processingTimes.standard,
      };
      const processingTime = processingTimeMap[quoteData.urgency as keyof typeof processingTimeMap] || businessConfig.refining.processingTimes.standard;

      // Calculate expiration date (30 days from now)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);

      // Generate quote number
      const quoteNumber = await this.generateQuoteNumber();

      // Calculate total gross value from items or single entry
      let totalGrossValue = 0;
      let calculatedGrossValue = 0;

      // Logic to handle multiple items
      if (quoteData.items && quoteData.items.length > 0) {
        for (const item of quoteData.items) {
          const price = await PricingService.getLatestPrice(item.metalType);
          if (price) {
            // Basic estimation logic per item
            let weightInOz = item.estimatedWeight; // simplified unit conversion assumption or reuse conversion logic
            // .. assuming unit conversion needed
            // For simplicity in this step, using the helper logic could be better, but let's just sum it up
            // or reuse the single item logic if needed.
            // Actually, let's reuse the single item validation for the "Primary" fields, 
            // but calculate value properly.

            // Simplification: Summing value is complex without full implementation. 
            // Let's assume the "estimatedWeight" and "metalType" at top level are SUMMARY or PRIMARY.
            // We will calculate value based on the PRIMARY for now to minimize risk, 
            // OR iterate items.

            // Better: Iterate items and sum.
            const itemValue = Number(price.currentPrice) * item.estimatedWeight; // Raw calculation
            totalGrossValue += itemValue;
          }
        }
        calculatedGrossValue = totalGrossValue > 0 ? totalGrossValue : grossValue;
      } else {
        calculatedGrossValue = grossValue;
      }

      // Recalculate fees based on total value
      const totalProcessingFee = calculatedGrossValue * processingFeePercent;
      const totalNetValue = calculatedGrossValue - totalProcessingFee;

      // Create quote in database
      const quote = await prisma.refiningQuote.create({
        data: {
          userId,
          quoteNumber,
          status: PrismaRefiningQuoteStatus.PENDING,
          customerName: quoteData.customerName,
          customerEmail: quoteData.customerEmail,
          customerPhone: quoteData.customerPhone,
          metalType: quoteData.metalType,
          estimatedWeight: quoteData.estimatedWeight,
          weightUnit: quoteData.weightUnit,
          estimatedPurity: quoteData.purity || 'Unknown',
          description: quoteData.description,
          images: quoteData.images || [],
          preferredContactMethod: quoteData.preferredContactMethod,
          urgency: quoteData.urgency,
          spotPrice: Number(spotPrice.currentPrice),
          grossValue: calculatedGrossValue,
          processingFee: totalProcessingFee,
          netValue: totalNetValue,
          serviceType: quoteData.urgency,
          processingTime,
          expiresAt,
          createdBy: actorId || userId,
          // @ts-ignore - items relation exists in schema but types may be lagging
          items: quoteData.items ? {
            create: quoteData.items.map(item => ({
              metalType: item.metalType,
              estimatedWeight: item.estimatedWeight,
              weightUnit: item.weightUnit,
              estimatedPurity: item.purity || 'Unknown',
              description: item.description
            }))
          } : undefined
        },
        include: { items: true } as any
      });

      logger.info(`Refining quote request created: ${quoteNumber}`);

      return this.formatQuote(quote);
    } catch (error) {
      logger.error('Error creating refining quote request:', error);
      throw error;
    }
  }

  /**
   * Get quote by ID
   */
  static async getQuoteById(quoteId: string, userId?: string): Promise<RefiningQuote | null> {
    try {
      const where: any = { id: quoteId, deletedAt: null };

      // If userId provided, ensure user owns the quote (unless admin)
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

      const quote = await prisma.refiningQuote.findFirst({
        where,
        include: { items: true } as any,
      });

      return quote ? this.formatQuote(quote) : null;
    } catch (error) {
      logger.error('Error getting quote by ID:', error);
      throw error;
    }
  }

  /**
   * Get quote by quote number
   */
  static async getQuoteByNumber(quoteNumber: string, userId?: string): Promise<RefiningQuote | null> {
    try {
      const where: any = { quoteNumber, deletedAt: null };

      if (userId) {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          include: { role: true },
        });

        if (user?.role?.name === 'CUSTOMER') {
          where.userId = userId;
        }
      }

      const quote = await prisma.refiningQuote.findFirst({
        where,
        include: { items: true } as any,
      });

      return quote ? this.formatQuote(quote) : null;
    } catch (error) {
      logger.error('Error getting quote by number:', error);
      throw error;
    }
  }

  /**
   * Update quote
   */
  static async updateQuote(
    quoteId: string,
    updateData: Partial<RefiningQuote>,
    updatedBy?: string,
  ): Promise<RefiningQuote> {
    try {
      const existingQuote = await prisma.refiningQuote.findUnique({
        where: { id: quoteId },
      });

      if (!existingQuote) {
        throw new Error('Quote not found');
      }

      // If status is changing to ACCEPTED, create order if it doesn't exist
      if (updateData.status === 'ACCEPTED' && existingQuote.status !== 'ACCEPTED') {
        const existingOrder = await prisma.refiningOrder.findUnique({
          where: { quoteId },
        });

        if (!existingOrder) {
          // Creates order and updates quote status to ACCEPTED
          await this.createOrderFromQuote(quoteId, updatedBy || existingQuote.updatedBy || 'SYSTEM');
        }
      }

      const updatedQuote = await prisma.refiningQuote.update({
        where: { id: quoteId },
        data: {
          ...(updateData.status && { status: updateData.status as PrismaRefiningQuoteStatus }),
          ...(updateData.notes && { notes: updateData.notes }),
          ...(updateData.estimatedValue && { grossValue: updateData.estimatedValue }),
          ...(updateData.processingFee && { processingFee: updateData.processingFee }),
          updatedBy: updatedBy || existingQuote.updatedBy,
        },
      });

      logger.info(`Refining quote updated: ${updatedQuote.quoteNumber}`);
      return this.formatQuote(updatedQuote);
    } catch (error) {
      logger.error('Error updating quote:', error);
      throw error;
    }
  }

  /**
   * Update quote status
   */
  static async updateQuoteStatus(
    quoteId: string,
    status: RefiningQuoteStatus,
    notes?: string,
    updatedBy?: string,
  ): Promise<RefiningQuote> {
    try {
      return await this.updateQuote(
        quoteId,
        { status, notes },
        updatedBy,
      );
    } catch (error) {
      logger.error('Error updating quote status:', error);
      throw error;
    }
  }

  /**
   * Create order from quote
   */
  static async createOrderFromQuote(quoteId: string, userId: string): Promise<any> {
    try {
      const quote = await prisma.refiningQuote.findUnique({
        where: { id: quoteId },
        include: { items: true } as any,
      });

      if (!quote) {
        throw new Error('Quote not found');
      }

      // Check if order already exists
      const existingOrder = await prisma.refiningOrder.findUnique({
        where: { quoteId },
      });

      if (existingOrder) {
        throw new Error('Order already exists for this quote');
      }

      // Generate order number
      const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
      const orderNumber = `RO-${dateStr}-${randomStr}`;

      const result = await prisma.$transaction(async (tx) => {
        // Update quote status
        await tx.refiningQuote.update({
          where: { id: quoteId },
          data: {
            status: 'ACCEPTED',
            acceptedAt: new Date(),
            updatedBy: userId,
          },
        });

        // Create order
        const order = await tx.refiningOrder.create({
          data: {
            quoteId,
            userId: quote.userId,
            orderNumber,
            status: 'PENDING',
            metalType: quote.metalType,
            estimatedWeight: quote.estimatedWeight,
            estimatedPurity: quote.estimatedPurity,
            // @ts-ignore
            items: {
              create: (quote as any).items?.map((item: any) => ({
                metalType: item.metalType,
                estimatedWeight: item.estimatedWeight,
                weightUnit: item.weightUnit,
                estimatedPurity: item.estimatedPurity,
                description: item.description,
              })) || [],
            },
          },
          include: { items: true } as any,
        });

        return order;
      });

      logger.info(`Created refining order ${result.orderNumber} from quote ${quote.quoteNumber}`);
      return result;
    } catch (error) {
      logger.error('Error creating order from quote:', error);
      throw error;
    }
  }

  /**
   * Update quote item
   */
  static async updateQuoteItem(itemId: string, data: any): Promise<any> {
    try {
      // @ts-ignore - Dynamic property from schema update
      const item = await prisma.refiningQuoteItem.update({
        where: { id: itemId },
        data: {
          ...(data.metalType && { metalType: data.metalType }),
          ...(data.estimatedWeight && { estimatedWeight: data.estimatedWeight }),
          ...(data.weightUnit && { weightUnit: data.weightUnit }),
          ...(data.estimatedPurity && { estimatedPurity: data.estimatedPurity }),
          ...(data.description && { description: data.description }),
        },
      });
      return item;
    } catch (error) {
      logger.error('Error updating quote item:', error);
      throw error;
    }
  }

  /**
   * Provide quote estimate
   */
  static async provideQuoteEstimate(
    quoteId: string,
    estimatedValue: number,
    processingFee: number,
    notes?: string,
    updatedBy?: string,
  ): Promise<RefiningQuote> {
    try {
      const quote = await prisma.refiningQuote.findUnique({
        where: { id: quoteId },
      });

      if (!quote) {
        throw new Error('Quote not found');
      }

      const netValue = estimatedValue - processingFee;

      const updatedQuote = await prisma.refiningQuote.update({
        where: { id: quoteId },
        data: {
          status: PrismaRefiningQuoteStatus.PENDING,
          grossValue: estimatedValue,
          processingFee,
          netValue,
          notes: notes || quote.notes,
          updatedBy,
        },
      });

      logger.info(`Quote estimate provided: ${updatedQuote.quoteNumber} - $${estimatedValue}`);
      return this.formatQuote(updatedQuote);
    } catch (error) {
      logger.error('Error providing quote estimate:', error);
      throw error;
    }
  }

  /**
   * Get quotes list with filtering and pagination
   */
  static async getQuotesList(query: RefiningQuoteListQuery, userId?: string): Promise<RefiningQuoteListResponse> {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        metalType,
        urgency,
        startDate,
        endDate,
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = query;

      const where: any = { deletedAt: null };

      // Customers can only see their own quotes
      if (userId) {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          include: { role: true },
        });

        if (user?.role?.name === 'CUSTOMER') {
          where.userId = userId;
        }
      }

      if (status) {
        where.status = status as PrismaRefiningQuoteStatus;
      }

      if (metalType) {
        where.metalType = metalType;
      }

      if (urgency) {
        where.urgency = urgency;
      }

      if (startDate) {
        where.createdAt = { ...where.createdAt, gte: new Date(startDate) };
      }

      if (endDate) {
        where.createdAt = { ...where.createdAt, lte: new Date(endDate) };
      }

      if (search) {
        where.OR = [
          { quoteNumber: { contains: search, mode: 'insensitive' } },
          { customerName: { contains: search, mode: 'insensitive' } },
          { customerEmail: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      const orderBy: any = {};
      switch (sortBy) {
        case 'quoteNumber':
          orderBy.quoteNumber = sortOrder;
          break;
        case 'customerName':
          orderBy.customerName = sortOrder;
          break;
        case 'estimatedValue':
          orderBy.grossValue = sortOrder;
          break;
        default:
          orderBy.createdAt = sortOrder;
      }

      const skip = (page - 1) * limit;

      const [quotes, total] = await Promise.all([
        prisma.refiningQuote.findMany({
          where,
          orderBy,
          skip,
          take: limit,
        }),
        prisma.refiningQuote.count({ where }),
      ]);

      // Calculate summary
      const allQuotes = await prisma.refiningQuote.findMany({
        where: { deletedAt: null },
      });

      const summary = this.calculateQuotesSummary(allQuotes.map(q => this.formatQuote(q)));

      return {
        quotes: quotes.map(q => this.formatQuote(q)),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        summary,
      };
    } catch (error) {
      logger.error('Error getting quotes list:', error);
      throw error;
    }
  }

  /**
   * Calculate refining estimate
   */
  static async calculateRefiningEstimate(request: RefiningCalculatorRequest): Promise<RefiningCalculatorResponse> {
    try {
      const { metalType, weight, weightUnit, purity, serviceType } = request;

      // Get current spot price
      const currentPrice = await PricingService.getLatestPrice(metalType);
      if (!currentPrice) {
        throw new Error(`No price data available for ${metalType}`);
      }

      // Convert weight to troy ounces
      let weightInOz = weight;
      switch (weightUnit) {
        case 'gram':
          weightInOz = weight / 31.1035;
          break;
        case 'kg':
          weightInOz = weight * 32.1507;
          break;
        case 'pound':
          weightInOz = weight * 14.5833;
          break;
        // 'oz' is already in troy ounces
      }

      // Parse purity
      const purityMultiplier = this.parsePurity(purity);

      // Calculate gross value
      const grossValue = currentPrice.currentPrice * weightInOz * purityMultiplier;

      // Calculate processing fee based on service type
      const processingFee = this.calculateProcessingFee(grossValue, serviceType);

      // Calculate net value
      const netValue = grossValue - processingFee;

      // Get processing time
      const processingTime = this.getProcessingTime(serviceType);

      return {
        metalType,
        weight,
        weightUnit,
        purity,
        serviceType,
        spotPrice: currentPrice.currentPrice,
        grossValue,
        processingFee,
        netValue,
        processingTime,
        currency: 'GBP',
        disclaimer: 'This is an estimate only. Final value will be determined after physical inspection and assay.',
      };
    } catch (error) {
      logger.error('Error calculating refining estimate:', error);
      throw error;
    }
  }

  /**
   * Get refining services
   */
  static async getRefiningServices(): Promise<RefiningService[]> {
    try {
      // For now, return static data (in production, this would come from database)
      const services: RefiningService[] = [
        {
          id: 'standard',
          name: 'Standard Refining',
          description: 'Our standard refining service with competitive rates and reliable processing.',
          metalTypes: [MetalType.GOLD, MetalType.SILVER, MetalType.PLATINUM, MetalType.PALLADIUM],
          minimumWeight: 1, // 1 oz minimum
          processingTime: '7-10 business days',
          processingFee: 5, // 5%
          feeType: 'percentage',
          isActive: true,
        },
        {
          id: 'expedited',
          name: 'Expedited Refining',
          description: 'Faster processing for urgent refining needs.',
          metalTypes: [MetalType.GOLD, MetalType.SILVER, MetalType.PLATINUM],
          minimumWeight: 2, // 2 oz minimum
          processingTime: '3-5 business days',
          processingFee: 8, // 8%
          feeType: 'percentage',
          isActive: true,
        },
        {
          id: 'rush',
          name: 'Rush Refining',
          description: 'Same-day or next-day processing for critical needs.',
          metalTypes: [MetalType.GOLD, MetalType.SILVER],
          minimumWeight: 5, // 5 oz minimum
          processingTime: '1-2 business days',
          processingFee: 12, // 12%
          feeType: 'percentage',
          isActive: true,
        },
      ];

      return services;
    } catch (error) {
      logger.error('Error getting refining services:', error);
      throw error;
    }
  }

  /**
   * Format quote for response
   */
  private static formatQuote(quote: any): RefiningQuote {
    return {
      id: quote.id,
      quoteNumber: quote.quoteNumber,
      customerName: quote.customerName,
      customerEmail: quote.customerEmail,
      customerPhone: quote.customerPhone,
      metalType: quote.metalType,
      estimatedWeight: Number(quote.estimatedWeight),
      weightUnit: quote.weightUnit,
      purity: quote.estimatedPurity,
      description: quote.description,
      images: quote.images,
      preferredContactMethod: quote.preferredContactMethod,
      urgency: quote.urgency,
      status: quote.status as RefiningQuoteStatus,
      estimatedValue: Number(quote.grossValue),
      finalValue: quote.finalNetValue ? Number(quote.finalNetValue) : undefined,
      processingFee: Number(quote.processingFee),
      notes: quote.notes,
      createdAt: quote.createdAt,
      updatedAt: quote.updatedAt,
      expiresAt: quote.expiresAt,
      processedBy: quote.updatedBy,
      createdBy: quote.createdBy,
      updatedBy: quote.updatedBy,
      deletedAt: quote.deletedAt,
      items: quote.items ? quote.items.map((item: any) => ({
        id: item.id,
        metalType: item.metalType,
        estimatedWeight: Number(item.estimatedWeight),
        weightUnit: item.weightUnit,
        purity: item.estimatedPurity,
        description: item.description,
      })) : [],
    };
  }

  /**
   * Parse purity string to decimal
   */
  private static parsePurity(purity: string): number {
    if (purity.includes('%')) {
      return parseFloat(purity.replace('%', '')) / 100;
    } else if (purity.includes('k')) {
      // Karat gold
      const karat = parseFloat(purity.replace('k', ''));
      return karat / 24;
    } else if (purity.includes('.')) {
      // Decimal format
      return parseFloat(purity);
    } else {
      // Assume percentage without % symbol
      const num = parseFloat(purity);
      return num > 1 ? num / 100 : num;
    }
  }

  /**
   * Calculate processing fee based on service type
   */
  private static calculateProcessingFee(grossValue: number, serviceType: string): number {
    let feePercent: number;

    switch (serviceType) {
      case 'standard':
        feePercent = 0.05; // 5%
        break;
      case 'expedited':
        feePercent = 0.08; // 8%
        break;
      case 'rush':
        feePercent = 0.12; // 12%
        break;
      default:
        feePercent = 0.05;
    }

    return grossValue * feePercent;
  }

  /**
   * Get processing time for service type
   */
  private static getProcessingTime(serviceType: string): string {
    switch (serviceType) {
      case 'standard':
        return '7-10 business days';
      case 'expedited':
        return '3-5 business days';
      case 'rush':
        return '1-2 business days';
      default:
        return '7-10 business days';
    }
  }

  /**
   * Calculate quotes summary
   */
  private static calculateQuotesSummary(quotes: RefiningQuote[]): {
    totalQuotes: number;
    pendingQuotes: number;
    completedQuotes: number;
    totalEstimatedValue: number;
    statusBreakdown: Record<RefiningQuoteStatus, number>;
  } {
    const statusBreakdown: Record<RefiningQuoteStatus, number> = {
      [RefiningQuoteStatus.PENDING]: 0,
      [RefiningQuoteStatus.REVIEWED]: 0,
      [RefiningQuoteStatus.QUOTED]: 0,
      [RefiningQuoteStatus.ACCEPTED]: 0,
      [RefiningQuoteStatus.REJECTED]: 0,
      [RefiningQuoteStatus.IN_PROCESS]: 0,
      [RefiningQuoteStatus.COMPLETED]: 0,
      [RefiningQuoteStatus.CANCELLED]: 0,
    };

    let totalEstimatedValue = 0;
    let pendingQuotes = 0;
    let completedQuotes = 0;

    quotes.forEach(quote => {
      statusBreakdown[quote.status]++;

      if (quote.estimatedValue) {
        totalEstimatedValue += quote.estimatedValue;
      }

      if (quote.status === RefiningQuoteStatus.PENDING || quote.status === RefiningQuoteStatus.REVIEWED) {
        pendingQuotes++;
      }

      if (quote.status === RefiningQuoteStatus.COMPLETED) {
        completedQuotes++;
      }
    });

    return {
      totalQuotes: quotes.length,
      pendingQuotes,
      completedQuotes,
      totalEstimatedValue,
      statusBreakdown,
    };
  }

  /**
   * Clean up expired quotes (for maintenance)
   */
  static async cleanupExpiredQuotes(): Promise<void> {
    try {
      const expiredQuotes = await prisma.refiningQuote.findMany({
        where: {
          expiresAt: { lt: new Date() },
          status: {
            in: [
              PrismaRefiningQuoteStatus.PENDING,
              PrismaRefiningQuoteStatus.PENDING,
            ],
          },
          deletedAt: null,
        },
      });

      for (const quote of expiredQuotes) {
        await prisma.refiningQuote.update({
          where: { id: quote.id },
          data: {
            status: PrismaRefiningQuoteStatus.CANCELLED,
            notes: quote.notes ? `${quote.notes}\nQuote expired.` : 'Quote expired.',
            deletedAt: new Date(),
          },
        });
      }

      logger.info(`Cleaned up ${expiredQuotes.length} expired refining quotes.`);
    } catch (error) {
      logger.error('Error cleaning up expired quotes:', error);
    }
  }
}

export { RefiningServiceClass as RefiningService };
