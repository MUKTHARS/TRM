import { Request, Response } from 'express';
import { RefiningService } from '@/services/refining.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';
import { RefiningQuoteRequest, RefiningQuoteListQuery } from '@/types/refining';

export class RefiningController {
  /**
   * Create a new refining quote request
   */
  static async createQuoteRequest(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      if (!req.user.roles.includes('CUSTOMER')) {
        ApiResponse.forbidden(res, 'Only customers can submit refining quotes');
        return;
      }

      const quoteData: RefiningQuoteRequest = {
        customerName: `${req.body.firstName || ''} ${req.body.lastName || ''}`.trim() || req.body.customerName,
        customerEmail: req.body.customerEmail || req.user.email,
        customerPhone: req.body.customerPhone,
        metalType: req.body.metalType,
        estimatedWeight: req.body.estimatedWeight,
        weightUnit: req.body.weightUnit,
        purity: req.body.purity,
        description: req.body.description,
        images: req.body.images,
        preferredContactMethod: req.body.preferredContactMethod,
        urgency: req.body.urgency,
        items: req.body.items,
      };

      // Validate required fields
      if (!quoteData.metalType || !quoteData.estimatedWeight || !quoteData.weightUnit || !quoteData.description) {
        ApiResponse.badRequest(res, 'Metal type, estimated weight, weight unit, and description are required');
        return;
      }

      // Validate items if present
      if (quoteData.items && Array.isArray(quoteData.items)) {
        for (const item of quoteData.items) {
          if (!item.metalType || !item.estimatedWeight || !item.weightUnit) {
            ApiResponse.badRequest(res, 'All items must have metal type, estimated weight, and weight unit');
            return;
          }
        }
      }

      const quote = await RefiningService.createQuoteRequest(quoteData, req.user.userId, req.user.userId);
      ApiResponse.created(res, { quote }, 'Refining quote request created successfully');
    } catch (error) {
      logger.error('Create refining quote controller error:', error);

      if (error instanceof Error) {
        if (error.message.includes('KYC verification required')) {
          ApiResponse.forbidden(res, error.message);
          return;
        }
        if (error.message.includes('not found') || error.message.includes('Invalid') || error.message.includes('available')) {
          ApiResponse.badRequest(res, error.message);
          return;
        }
      }
      ApiResponse.error(res, 'Failed to create refining quote request', 500, error);
    }
  }

  /**
   * Get refining quote by ID
   */
  static async getQuote(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { quoteId } = req.params;
      const quote = await RefiningService.getQuoteById(quoteId, req.user.userId);

      if (!quote) {
        ApiResponse.notFound(res, 'Refining quote not found');
        return;
      }

      ApiResponse.success(res, { quote }, 'Refining quote retrieved successfully');
    } catch (error) {
      logger.error('Get refining quote controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve refining quote', 500, error);
    }
  }

  /**
   * Get refining quote by quote number
   */
  static async getQuoteByNumber(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { quoteNumber } = req.params;
      const quote = await RefiningService.getQuoteByNumber(quoteNumber, req.user.userId);

      if (!quote) {
        ApiResponse.notFound(res, 'Refining quote not found');
        return;
      }

      ApiResponse.success(res, { quote }, 'Refining quote retrieved successfully');
    } catch (error) {
      logger.error('Get refining quote by number controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve refining quote', 500, error);
    }
  }

  /**
   * List refining quotes
   */
  static async listQuotes(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const query: RefiningQuoteListQuery = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 20,
        status: req.query.status as any,
        metalType: req.query.metalType as any,
        urgency: req.query.urgency as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        search: req.query.search as string,
        sortBy: req.query.sortBy as any,
        sortOrder: req.query.sortOrder as 'asc' | 'desc',
      };

      const result = await RefiningService.getQuotesList(query, req.user.userId);
      ApiResponse.success(res, result, 'Refining quotes retrieved successfully');
    } catch (error) {
      logger.error('List refining quotes controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve refining quotes', 500, error);
    }
  }

  /**
   * Update refining quote
   */
  static async updateQuote(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { quoteId } = req.params;
      const updateData = req.body;

      const quote = await RefiningService.updateQuote(quoteId, updateData, req.user.userId);
      ApiResponse.success(res, { quote }, 'Refining quote updated successfully');
    } catch (error) {
      logger.error('Update refining quote controller error:', error);

      if (error instanceof Error && error.message.includes('not found')) {
        ApiResponse.notFound(res, error.message);
        return;
      }
      ApiResponse.error(res, 'Failed to update refining quote', 500, error);
    }
  }

  /**
   * Provide quote estimate (Admin/Staff only)
   */
  static async provideQuoteEstimate(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { quoteId } = req.params;
      const { estimatedValue, processingFee, notes } = req.body;

      if (!estimatedValue || !processingFee) {
        ApiResponse.badRequest(res, 'Estimated value and processing fee are required');
        return;
      }

      const quote = await RefiningService.provideQuoteEstimate(
        quoteId,
        estimatedValue,
        processingFee,
        notes,
        req.user.userId,
      );

      ApiResponse.success(res, { quote }, 'Quote estimate provided successfully');
    } catch (error) {
      logger.error('Provide quote estimate controller error:', error);

      if (error instanceof Error && error.message.includes('not found')) {
        ApiResponse.notFound(res, error.message);
        return;
      }
      ApiResponse.error(res, 'Failed to provide quote estimate', 500, error);
    }
  }

  /**
   * Calculate refining estimate (calculator)
   */
  static async calculateEstimate(req: Request, res: Response): Promise<void> {
    try {
      const estimate = await RefiningService.calculateRefiningEstimate(req.body);
      ApiResponse.success(res, { estimate }, 'Refining estimate calculated successfully');
    } catch (error) {
      logger.error('Calculate refining estimate controller error:', error);

      if (error instanceof Error && error.message.includes('available')) {
        ApiResponse.badRequest(res, error.message);
        return;
      }
      ApiResponse.error(res, 'Failed to calculate refining estimate', 500, error);
    }
  }

  /**
   * Get refining services
   */
  static async getServices(req: Request, res: Response): Promise<void> {
    try {
      const services = await RefiningService.getRefiningServices();
      ApiResponse.success(res, { services }, 'Refining services retrieved successfully');
    } catch (error) {
      logger.error('Get refining services controller error:', error);
      ApiResponse.error(res, 'Failed to get refining services', 500, error);
    }
  }

  /**
   * Accept quote and create order
   */
  static async acceptQuote(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { quoteId } = req.params;
      const order = await RefiningService.createOrderFromQuote(quoteId, req.user.userId);
      ApiResponse.created(res, { order }, 'Refining quote accepted and order created');
    } catch (error) {
      logger.error('Accept quote controller error:', error);
      ApiResponse.error(res, 'Failed to accept refining quote', 500, error);
    }
  }

  /**
   * Update quote item
   */
  static async updateQuoteItem(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { itemId } = req.params;
      const updateData = req.body;
      const item = await RefiningService.updateQuoteItem(itemId, updateData);

      ApiResponse.success(res, { item }, 'Quote item updated successfully');
    } catch (error) {
      logger.error('Update quote item controller error:', error);
      ApiResponse.error(res, 'Failed to update quote item', 500, error);
    }
  }

}

